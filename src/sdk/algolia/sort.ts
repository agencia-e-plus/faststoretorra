import type { SearchState } from '@faststore/sdk';
import { getAlgoliaProductsIndex, type AlgoliaIndexName } from './config';

export type AlgoliaSearchSort = SearchState['sort'];

export const mapSortToAlgoliaIndex = (sort?: AlgoliaSearchSort | string | null): AlgoliaIndexName => {
	const products = getAlgoliaProductsIndex();

	switch (sort) {
		case 'price_asc':
			return `${products}_price_asc` as AlgoliaIndexName;
		case 'price_desc':
			return `${products}_price_desc` as AlgoliaIndexName;
		case 'score_desc':
		case 'relevance':
		default:
			return products;
	}
};

/** Sorts com réplica Algolia. Demais opções da PLP só existem no VTEX IS. */
export const ALGOLIA_SORT_OPTIONS: { value: AlgoliaSearchSort; label: string }[] = [
	{ value: 'score_desc', label: 'Relevância' },
	{ value: 'price_asc', label: 'Menor preço' },
	{ value: 'price_desc', label: 'Maior preço' },
];
