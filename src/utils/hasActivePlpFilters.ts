const INTERNAL_FACET_KEYS = new Set(['fuzzy', 'operator']);

type SelectedFacet = { key: string; value: string };

function facetId(facet: SelectedFacet): string {
	return `${facet.key}\0${facet.value}`;
}

/**
 * Filtro aplicado pelo usuário, fora da identidade da página.
 *
 * `category-*`, `fuzzy` e `operator` nunca contam. `pageFacets` é a base da
 * página (rota de marca/categoria e facets fixos do CMS): o mesmo par
 * chave+valor não é filtro. Outro valor na mesma chave, ou qualquer outra
 * chave, continua sendo filtro.
 */
export function hasActivePlpFilters(selectedFacets: SelectedFacet[], pageFacets: SelectedFacet[] = []): boolean {
	const pageFacetIds = new Set(pageFacets.map(facetId));

	return selectedFacets.some((facet) => {
		if (pageFacetIds.has(facetId(facet))) return false;
		if (facet.key.startsWith('category-')) return false;
		if (INTERNAL_FACET_KEYS.has(facet.key)) return false;
		return true;
	});
}
