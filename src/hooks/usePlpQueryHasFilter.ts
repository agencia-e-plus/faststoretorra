import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { useSearch } from '@faststore/sdk';

import { useSearchResultBridge } from '../sdk/search/searchResultBridge';
import { hasActivePlpFilters } from '../utils/hasActivePlpFilters';

type PageFacet = { key: string; value: string };

function routeFacetsOf(page: ReturnType<typeof usePage>): PageFacet[] {
	if (!isPLP(page)) return [];

	const facets = page.data?.collection?.meta?.selectedFacets;
	if (!Array.isArray(facets)) return [];

	return facets.flatMap((facet) => {
		if (!facet || typeof facet.key !== 'string' || typeof facet.value !== 'string') return [];
		return [{ key: facet.key, value: facet.value }];
	});
}

/**
 * True quando a listagem tem filtro de usuário ativo.
 *
 * Substitui a checagem legado da Deco (`?filter.`): no FastStore os facets vão
 * para a URL como `?subcategorias=…&facets=…` via `useSearch` / `onChange`.
 *
 * A base da página não conta: facets da rota (`collection.meta`, ex. a marca
 * em `/sawary` ou `category-1` da PLP) e os publicados pelo SearchResult
 * (rota + CMS). `fuzzy` e `operator` também não. `category-*` além dessa base
 * conta como filtro (ex. subcategoria ou categoria numa LP de cluster).
 * Fora de uma listagem o store do SDK é global e pode reter facets ao ir para
 * a home.
 */
export function usePlpQueryHasFilter(): boolean {
	const page = usePage();
	const { state } = useSearch();
	const bridge = useSearchResultBridge();
	const hasSearchResult = bridge != null;

	if (!isPLP(page) && !isSearchPage(page) && !hasSearchResult) return false;

	return hasActivePlpFilters(state.selectedFacets, [...routeFacetsOf(page), ...(bridge?.pageFacets ?? [])]);
}
