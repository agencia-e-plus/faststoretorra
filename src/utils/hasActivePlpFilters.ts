const INTERNAL_FACET_KEYS = new Set(['fuzzy', 'operator']);

type SelectedFacet = { key: string; value: string };

export function hasActivePlpFilters(selectedFacets: SelectedFacet[]): boolean {
	return selectedFacets.some((facet) => !facet.key.startsWith('category-') && !INTERNAL_FACET_KEYS.has(facet.key));
}
