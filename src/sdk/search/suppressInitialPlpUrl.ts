import { parseSearchState } from '@faststore/sdk';

import { hasActivePlpFilters } from '../../utils/hasActivePlpFilters';

/**
 * Impede a "materialização" do estado de busca na URL ao entrar numa PLP (e ao
 * paginar com `?page=`).
 *
 * Por que não um override de `src/sdk/search/state.ts`: no build do FastStore o alias
 * `src/*` resolve para o `src` do `@faststore/core` — só componentes/seções do CMS
 * são sobrescrevíveis. O `useApplySearchState` do template PLP do core NÃO é
 * sobrescrevível em produção. Por isso interceptamos no `history`.
 *
 * TIMING: instalado em `src/sdk/analytics/index.ts` (grafo do `_app`), antes da
 * hidratação / primeiro `replaceState` do ProductListing.
 *
 * Descarta escritas que:
 * (a) partem de URL limpa **ou** só com params SEO (`page` / `sort` / `q`);
 * (b) trazem a assinatura FastStore (`facets`);
 * (c) não têm filtro ativo do usuário.
 *
 * Assim `?page=2` não vira `?category-1=…&facets=…&page=2` (#31508). Qualquer
 * filtro real do usuário continua materializando a URL completa.
 */

const SEO_QUERY_PARAMS = new Set(['page', 'sort', 'q']);

export function isSeoOnlyPlpSearch(search: string): boolean {
	const raw = search.startsWith('?') ? search.slice(1) : search;
	if (!raw) return true;
	const params = new URLSearchParams(raw);
	for (const key of Array.from(params.keys())) {
		if (!SEO_QUERY_PARAMS.has(key)) return false;
	}
	return true;
}

function shouldSuppress(url: string | URL | null | undefined): boolean {
	if (url == null) return false;
	if (!isSeoOnlyPlpSearch(window.location.search)) return false;
	try {
		const next = new URL(String(url), window.location.origin);
		// `facets` é a assinatura da serialização de busca do FastStore.
		if (next.search === '' || !next.searchParams.has('facets')) return false;
		const { selectedFacets } = parseSearchState(next);
		return !hasActivePlpFilters(selectedFacets);
	} catch {
		return false;
	}
}

export function installSuppressInitialPlpUrl(): void {
	if (typeof window === 'undefined') return;

	const w = window as unknown as { __plpUrlGuardInstalled?: boolean };
	if (w.__plpUrlGuardInstalled) return;
	w.__plpUrlGuardInstalled = true;

	for (const method of ['replaceState', 'pushState'] as const) {
		const original = window.history[method].bind(window.history);
		window.history[method] = function (data: unknown, unused: string, url?: string | URL | null) {
			if (shouldSuppress(url)) return;
			return original(data as never, unused, url as never);
		};
	}
}
