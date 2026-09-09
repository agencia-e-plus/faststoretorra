import { getCheckoutAvailableQuantity } from '../../../../sdk/vtex/checkout/availableQuantity';

export const availableQuantityResolver = {
	Query: {
		skuAvailableQuantity: async (_: unknown, args: { skuId: string; sellerId: string }): Promise<number | null> => {
			return getCheckoutAvailableQuantity(args.skuId, args.sellerId);
		},
	},
};
