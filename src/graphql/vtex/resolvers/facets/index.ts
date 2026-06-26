import type { IStoreSelectedFacet, StoreSort } from '@faststore/core/api';
import { fetchIntelligentSearchFacets } from '../../../../sdk/vtex/search/fetchIntelligentSearchFacets';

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
			return fetchIntelligentSearchFacets(args);
		},
	},
};
