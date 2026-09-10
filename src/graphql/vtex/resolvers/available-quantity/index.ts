import { getCheckoutAvailableQuantities } from '../../../../sdk/vtex/checkout/availableQuantity';

export const availableQuantityResolver = {
	Query: {
		skuAvailableQuantity: async (_: unknown, args: { skuId: string; sellerId: string }): Promise<number | null> => {
			const [row] = await getCheckoutAvailableQuantities([args.skuId], args.sellerId);
			return row?.quantity ?? null;
		},
		skuAvailableQuantities: async (
			_: unknown,
			args: { skuIds: string[]; sellerId: string },
		): Promise<Array<{ skuId: string; quantity: number | null }>> => {
			return getCheckoutAvailableQuantities(args.skuIds ?? [], args.sellerId);
		},
	},
};
