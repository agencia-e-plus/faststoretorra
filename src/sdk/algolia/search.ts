import type { SearchState } from '@faststore/sdk';
import { getAlgoliaProductsIndex, getAlgoliaSuggestionsIndex } from './config';
import { getAlgoliaSearchClient, withInsightsParams } from './client';
import { toAlgoliaFilters } from './filters';
import { mapSortToAlgoliaIndex } from './sort';
import type { AlgoliaListingResult, AlgoliaProductHit, AlgoliaSuggestionsResult } from './types';
import type { IStoreSelectedFacet } from '@faststore/core/api';

type IndexedSuggestion = {
	query: string;
	products?: { exact_nb_hits?: number };
};

const toProductHit = (hit: Record<string, unknown>): AlgoliaProductHit => ({
	objectID: String(hit.objectID ?? hit.productID ?? ''),
	productID: String(hit.productID ?? hit.objectID ?? ''),
	inProductGroupWithID: hit.inProductGroupWithID ? String(hit.inProductGroupWithID) : undefined,
	available: Boolean(hit.available),
	name: typeof hit.name === 'string' ? hit.name : undefined,
});

export const searchAlgoliaSuggestions = async ({
	query,
	count = 4,
	hideUnavailable = true,
}: {
	query: string;
	count?: number;
	hideUnavailable?: boolean;
}): Promise<AlgoliaSuggestionsResult | null> => {
	const client = await getAlgoliaSearchClient();
	if (!client || !query.trim()) return null;

	const productsIndex = getAlgoliaProductsIndex();
	const suggestionsIndex = getAlgoliaSuggestionsIndex();

	const { results } = await client.search([
		{
			indexName: suggestionsIndex,
			query,
			params: withInsightsParams({ hitsPerPage: count }),
		},
		{
			indexName: productsIndex,
			query,
			params: withInsightsParams({
				hitsPerPage: count,
				filters: hideUnavailable ? 'available:true' : '',
				facets: [],
			}),
		},
	]);

	const [suggestionsResult, productsResult] = results as Array<{
		hits?: Array<Record<string, unknown>>;
		queryID?: string;
	}>;

	const suggestionHits = (suggestionsResult?.hits ?? []) as IndexedSuggestion[];
	const productHits = (productsResult?.hits ?? []).map(toProductHit);

	return {
		terms: suggestionHits.map((hit) => ({
			value: hit.query,
			hits: hit.products?.exact_nb_hits,
		})),
		hits: productHits,
		queryId: productsResult?.queryID ?? '',
		indexName: productsIndex,
	};
};

export const searchAlgoliaListing = async ({
	term,
	selectedFacets,
	sort,
	page = 0,
	hitsPerPage = 36,
	hideUnavailable = true,
}: {
	term: string;
	selectedFacets?: IStoreSelectedFacet[];
	sort?: SearchState['sort'] | string | null;
	page?: number;
	hitsPerPage?: number;
	hideUnavailable?: boolean;
}): Promise<AlgoliaListingResult | null> => {
	const client = await getAlgoliaSearchClient();
	if (!client) return null;

	const indexName = mapSortToAlgoliaIndex(sort);
	const filters = toAlgoliaFilters(selectedFacets, hideUnavailable);

	const { results } = await client.search([
		{
			indexName,
			query: term,
			params: withInsightsParams({
				filters,
				facets: [],
				hitsPerPage,
				page,
			}),
		},
		{
			indexName,
			query: term,
			params: {
				facetingAfterDistinct: true,
				facets: ['*'],
				hitsPerPage: 0,
				filters,
				sortFacetValuesBy: 'count',
			},
		},
	]);

	const [listingResult, facetsResult] = results as Array<{
		hits?: Array<Record<string, unknown>>;
		queryID?: string;
		nbHits?: number;
		page?: number;
		nbPages?: number;
		hitsPerPage?: number;
		facets?: Record<string, Record<string, number>>;
	}>;

	return {
		hits: (listingResult?.hits ?? []).map(toProductHit),
		facets: facetsResult?.facets ?? {},
		queryId: listingResult?.queryID ?? '',
		indexName,
		nbHits: listingResult?.nbHits ?? 0,
		page: listingResult?.page ?? page,
		nbPages: listingResult?.nbPages ?? 0,
		hitsPerPage: listingResult?.hitsPerPage ?? hitsPerPage,
	};
};
