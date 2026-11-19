const INTERNAL_FACET_KEYS = new Set(['fuzzy', 'operator']);

type SelectedFacet = { key: string; value: string };

/** Slugs da VTEX variam em caixa/acento entre rota e estado (`Calcados` x `calcados`). */
function normalizeFacetValue(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase();
}

function facetId(facet: SelectedFacet): string {
	return `${facet.key}\0${normalizeFacetValue(facet.value)}`;
}

/**
 * Filtro aplicado pelo usuário, fora da identidade da página.
 *
 * `fuzzy` e `operator` nunca contam. `pageFacets` é a base da página (rota de
 * marca/categoria e facets fixos do CMS): o mesmo par chave+valor não é filtro.
 * Outro valor na mesma chave, ou qualquer outra chave, continua sendo filtro —
 * inclusive `category-*`: em coleções (/outlet, /black-friday, /novidades) os
 * filtros Departamento/Subcategoria são `category-N`, e precisam esconder os
 * banners e ir para a URL como qualquer outro filtro.
 */
export function hasActivePlpFilters(selectedFacets: SelectedFacet[], pageFacets: SelectedFacet[] = []): boolean {
	const pageFacetIds = new Set(pageFacets.map(facetId));

	return selectedFacets.some((facet) => {
		if (INTERNAL_FACET_KEYS.has(facet.key)) return false;
		if (pageFacetIds.has(facetId(facet))) return false;
		return true;
	});
}

/**
 * Facets `category-N` implícitos no caminho de uma PLP de categoria
 * (`/feminino/vestidos` → `category-1=feminino`, `category-2=vestidos`).
 * Segmentos que não são categoria (ex. `/novidades`) geram pares que nunca
 * casam com um facet real, então são inofensivos.
 */
export function categoryFacetsFromPath(pathname: string): SelectedFacet[] {
	return pathname
		.split('/')
		.filter(Boolean)
		.map((segment, index) => {
			let value = segment;
			try {
				value = decodeURIComponent(segment);
			} catch {
				// segmento malformado: usa como veio
			}
			return { key: `category-${index + 1}`, value };
		});
}
