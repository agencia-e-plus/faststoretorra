import { parseSearchState } from '@faststore/sdk';

import { getPageBaseFacets } from './pageBaseFacets';
import { urlPageParamToSdkPage } from './pageParam';
import { categoryFacetsFromPath, hasActivePlpFilters } from '../../utils/hasActivePlpFilters';

/**
 * Impede a "materialização" inicial do estado de busca na URL ao entrar numa PLP.
 *
 * Por que não um override de `src/sdk/search/state.ts`: no build do FastStore o alias
 * `src/*` resolve para o `src` do `@faststore/core` — só componentes/seções do CMS
 * (registrados via `src/customizations/src/components`) são sobrescrevíveis. Um hook
 * interno do SDK (`useApplySearchState`, usado pelo template PLP do core) NÃO é
 * sobrescrevível: o override até roda no `faststore dev`, mas em produção o bundle usa
 * a versão do core. Por isso interceptamos aqui, no nível do `history`.
 *
 * TIMING: o patch precisa estar instalado ANTES do primeiro write, que vem de um
 * `useEffect` de mount do `ProductListing` do core (pós-hidratação). Por isso o install é
 * chamado de `src/sdk/analytics/index.ts`, que o `_app` importa estaticamente — o grafo do
 * `_app` é avaliado ANTES da hidratação, então o guard já está ativo quando o effect roda.
 * (Instalar pelo registry de seções não bastava: na PLP em produção ele carregava tarde e
 * o primeiro write escapava — o flash de "aparece e some".)
 *
 * O patch é cirúrgico: só descarta escritas que (a) partem de uma URL limpa, (b) trazem o
 * estado de busca do FastStore (param `facets`) e (c) não têm nenhum filtro ativo do
 * usuário (ignora fuzzy, operator e os facets que são a base da página — categorias do
 * caminho e defaults do CMS). Um `category-N` escolhido no filtro de uma coleção
 * (/outlet, /novidades) é filtro e vai para a URL. Qualquer outra escrita passa direto. Assim
 * que o usuário aplica um filtro, a URL volta a refletir o estado completo (incl. o sort).
 */

function shouldSuppress(url: string | URL | null | undefined): boolean {
	if (url == null || window.location.search !== '') return false;
	try {
		const next = new URL(String(url), window.location.origin);
		// `facets` é a assinatura da serialização de busca do FastStore — só mexemos nesse
		// caso específico, nunca em outras chamadas de history.
		if (next.search === '' || !next.searchParams.has('facets')) return false;
		// Paginação intencional (URL 1-based: page>=2, ou SDK page>0) não deve ser descartada.
		const nextSdkPage = urlPageParamToSdkPage(next.searchParams.get('page'));
		if (nextSdkPage > 0) return false;
		const { selectedFacets } = parseSearchState(next);
		// Base = categorias do caminho (rota de PLP de categoria, gravada pelo core antes do
		// chunk da SearchResult) + base registrada pela SearchResult (defaults do CMS).
		const pageFacets = [
			...categoryFacetsFromPath(window.location.pathname),
			...getPageBaseFacets(window.location.pathname),
		];
		return !hasActivePlpFilters(selectedFacets, pageFacets);
	} catch {
		return false;
	}
}

export function installSuppressInitialPlpUrl(): void {
	if (typeof window === 'undefined') return;

	const w = window as unknown as { __plpUrlGuardInstalled?: boolean };
	if (w.__plpUrlGuardInstalled) return;
	w.__plpUrlGuardInstalled = true;

	// Cobre replaceState (o que o core usa hoje) e pushState (defensivo).
	for (const method of ['replaceState', 'pushState'] as const) {
		const original = window.history[method].bind(window.history);
		window.history[method] = function (data: unknown, unused: string, url?: string | URL | null) {
			// Materialização inicial numa URL limpa e sem filtros -> mantém a URL limpa.
			if (shouldSuppress(url)) return;
			return original(data as never, unused, url as never);
		};
	}
}
