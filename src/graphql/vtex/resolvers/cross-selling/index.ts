import { QueryGetCrossSellingIdsArgs } from '@faststore/core/api';
import { VtexHttpClient } from '../../../../http-clients/vtex';

export const crossSellingResolver = {
	Query: {
		getCrossSellingIds: async (_parent: unknown, args: QueryGetCrossSellingIdsArgs) => {
			const vtexApi = new VtexHttpClient();

			const { crossSellingType, productId } = args;
			return await vtexApi.getCrossSellingIds({ crossSellingType, productId });
		},
	},
};
