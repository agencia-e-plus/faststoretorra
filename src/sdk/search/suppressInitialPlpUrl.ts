import { parseSearchState } from '@faststore/sdk';

import { hasActivePlpFilters } from '../../utils/hasActivePlpFilters';

/**
 * Impede a "materialização" inicial do estado de busca na URL ao entrar numa PLP.
 *
 * Por que não um override de `src/sdk/search/state.ts`: no build do FastStore o alias
 * `src/*` resolve para o `src` do `@faststore/core` — só componentes/seções do CMS
 * (registrados via `src/customizations/src/components`) são sobrescrevíveis. Um hook
 * interno do SDK (`useApplySearchState`, usado pelo template PLP do core) NÃO é
 * sobrescrevível: o override até roda no `faststore dev`, mas em produção o bundle usa
 * a versão do core. Por isso interceptamos aqui, no nível do `history.replaceState`.
 *
 * Este módulo é importado (por efeito) pelo registry `src/components/index.tsx`, que é
 * carregado estaticamente em toda página e cujo top-level roda ANTES dos effects de
 * mount do React — então o patch já está instalado quando o `ProductListing` do core
 * tenta escrever a URL no mount.
 *
 * O patch é cirúrgico: só descarta escritas que (a) partem de uma URL limpa,
 * (b) trazem o estado de busca do FastStore (param `facets`) e (c) não têm nenhum
 * filtro ativo do usuário (ignora category-*, fuzzy, operator). Qualquer outra escrita
 * passa direto para o `replaceState` original. Assim que o usuário aplica um filtro, a
 * URL volta a refletir o estado completo (incluindo o sort atual).
 */
export function installSuppressInitialPlpUrl(): void {
	if (typeof window === 'undefined') return;

	const w = window as unknown as { __plpUrlGuardInstalled?: boolean };
	if (w.__plpUrlGuardInstalled) return;
	w.__plpUrlGuardInstalled = true;

	const original = window.history.replaceState.bind(window.history);

	window.history.replaceState = function (data: unknown, unused: string, url?: string | URL | null) {
		try {
			if (url != null && window.location.search === '') {
				const next = new URL(String(url), window.location.origin);

				// `facets` é a assinatura da serialização de busca do FastStore — só mexemos
				// nesse caso específico, nunca em outras chamadas de replaceState.
				if (next.search !== '' && next.searchParams.has('facets')) {
					const { selectedFacets } = parseSearchState(next);
					if (!hasActivePlpFilters(selectedFacets)) {
						// Materialização inicial numa URL limpa e sem filtros -> mantém limpa.
						return;
					}
				}
			}
		} catch {
			// qualquer erro de parsing: não interfere, deixa passar.
		}

		return original(data as never, unused, url as never);
	};
}
