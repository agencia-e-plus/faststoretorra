import { QueryGetCrossSellingIdsArgs } from '@faststore/core/api';
import { VtexHttpClient } from '../../../../http-clients/vtex';
import { resolveOrFallback } from '../resolveOrFallback';

export const crossSellingResolver = {
	Query: {
		getCrossSellingIds: async (_parent: unknown, args: QueryGetCrossSellingIdsArgs) => {
			const { crossSellingType, productId } = args;
			// A stalled/failed catalog upstream empties the related-products shelf, not the page.
			return resolveOrFallback('getCrossSellingIds', [] as string[], () =>
				new VtexHttpClient().getCrossSellingIds({ crossSellingType, productId }),
			);
		},
	},
};
