import { getCheckoutAvailableQuantities } from '../../../../sdk/vtex/checkout/availableQuantity';
import { resolveOrFallback } from '../resolveOrFallback';

export const availableQuantityResolver = {
	Query: {
		skuAvailableQuantity: async (_: unknown, args: { skuId: string; sellerId: string }): Promise<number | null> => {
			// A stalled checkout upstream leaves the quantity unknown (null), not a broken PDP.
			return resolveOrFallback('skuAvailableQuantity', null, async () => {
				const [row] = await getCheckoutAvailableQuantities([args.skuId], args.sellerId);
				return row?.quantity ?? null;
			});
		},
		skuAvailableQuantities: async (
			_: unknown,
			args: { skuIds: string[]; sellerId: string },
		): Promise<Array<{ skuId: string; quantity: number | null }>> => {
			return resolveOrFallback('skuAvailableQuantities', [], () =>
				getCheckoutAvailableQuantities(args.skuIds ?? [], args.sellerId),
			);
		},
	},
};
