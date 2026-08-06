import type { IStoreSelectedFacet } from '@faststore/core/api';

/**
 * Facets injetados pelo FastStore / Intelligent Search na URL/state.
 * Não existem no índice Algolia — se forem enviados em `filters`, a busca volta vazia.
 */
const ALGOLIA_IGNORED_FACET_KEYS = new Set([
	'channel',
	'locale',
	'fuzzy',
	'operator',
	'available',
	'buy',
	'view',
	'similars',
	'viewAndBought',
	'accessories',
	'suggestions',
]);

export const isAlgoliaInteractiveFacet = (key: string): boolean => Boolean(key) && !ALGOLIA_IGNORED_FACET_KEYS.has(key);

/** Build Algolia `filters` string from FastStore selectedFacets (Deco listingPage parity). */
export const toAlgoliaFilters = (selectedFacets: IStoreSelectedFacet[] | undefined, hideUnavailable = true): string => {
	const grouped = new Map<string, string[]>();

	for (const facet of selectedFacets ?? []) {
		if (!facet?.key || !facet?.value) continue;
		if (!isAlgoliaInteractiveFacet(facet.key)) continue;

		const values = grouped.get(facet.key) ?? [];
		values.push(facet.value);
		grouped.set(facet.key, values);
	}

	if (hideUnavailable) {
		grouped.set('available', ['true']);
	}

	return Array.from(grouped.entries())
		.map(([key, values]) => `(${values.map((value: string) => `${key}:"${value}"`).join(' OR ')})`)
		.join(' AND ');
};

export const formatAlgoliaFacetLabel = (key: string): string => {
	const stripped = key.replace(/^(facets|groupFacets)\./, '');

	const labels: Record<string, string> = {
		category: 'Categoria',
		brand: 'Marca',
		available: 'Disponibilidade',
	};

	return labels[stripped] ?? stripped.charAt(0).toUpperCase() + stripped.slice(1);
};
