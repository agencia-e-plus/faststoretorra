import type { IStoreSelectedFacet, StoreSort } from '@faststore/core/api';
import { fetchIntelligentSearchFacets } from '../../../../sdk/vtex/search/fetchIntelligentSearchFacets';
import { resolveOrFallback } from '../resolveOrFallback';
import { mapPriceRanges } from './priceRanges';

type IntelligentSearchFacetsArgs = {
	term?: string | null;
	selectedFacets?: IStoreSelectedFacet[] | null;
	sort?: StoreSort | null;
	first?: number | null;
	after?: string | null;
};

export const facetsResolver = {
	Query: {
		intelligentSearchFacets: async (_: unknown, args: IntelligentSearchFacetsArgs) => {
			// A stalled/failed IS upstream blanks the filter facets, not the page.
			return resolveOrFallback('intelligentSearchFacets', [], () => fetchIntelligentSearchFacets(args));
		},
	},
	StoreFacetRange: {
		ranges: ({ values }: { values?: unknown }) => mapPriceRanges(values),
	},
};
