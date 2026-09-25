import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { useSearch } from '@faststore/sdk';

import { hasActivePlpFilters } from '../utils/hasActivePlpFilters';

/**
 * True quando a PLP/busca tem filtro de usuário ativo (não category-*, fuzzy, operator).
 *
 * Substitui a checagem legado da Deco (`?filter.`): no FastStore os facets vão
 * para a URL como `?subcategorias=…&facets=…` via `useSearch` / `onChange`.
 *
 * Só se aplica em PLP e página de busca — o store do SDK é global e pode
 * reter facets ao navegar para a home.
 */
export function usePlpQueryHasFilter(): boolean {
	const page = usePage();
	const { state } = useSearch();

	if (!isPLP(page) && !isSearchPage(page)) return false;

	return hasActivePlpFilters(state.selectedFacets);
}
