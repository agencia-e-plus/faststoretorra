import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { useSearch } from '@faststore/sdk';

import { useSearchResultBridge } from '../sdk/search/searchResultBridge';
import { hasActivePlpFilters } from '../utils/hasActivePlpFilters';

/**
 * True quando a listagem tem filtro de usuário ativo (não category-*, fuzzy, operator).
 *
 * Substitui a checagem legado da Deco (`?filter.`): no FastStore os facets vão
 * para a URL como `?subcategorias=…&facets=…` via `useSearch` / `onChange`.
 *
 * Vale para PLP nativa, busca e landing com SearchResult (coleção, ex. /novidades).
 * O id da coleção não entra em `selectedFacets` — só os filtros que o usuário aplica.
 * Fora de uma listagem o store do SDK é global e pode reter facets ao ir para a home.
 */
export function usePlpQueryHasFilter(): boolean {
	const page = usePage();
	const { state } = useSearch();
	const hasSearchResult = useSearchResultBridge() != null;

	if (!isPLP(page) && !isSearchPage(page) && !hasSearchResult) return false;

	return hasActivePlpFilters(state.selectedFacets);
}
