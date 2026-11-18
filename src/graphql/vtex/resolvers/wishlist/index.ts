import { addWishlistItem, getWishlistByEmail, removeWishlistItem } from '../../../../sdk/vtex/masterdata/wishlist';

import type { NormalizedWishlist } from './types';

export const wishlistResolver = {
	Query: {
		wishlist: async (_: unknown, args: { email: string }): Promise<NormalizedWishlist> => {
			return getWishlistByEmail(args.email);
		},
	},
	Mutation: {
		addWishlistItem: async (
			_: unknown,
			args: { email: string; item: { productId: string; skuId: string; source?: string | null } },
		): Promise<NormalizedWishlist> => {
			return addWishlistItem(args.email, {
				productId: args.item.productId,
				skuId: args.item.skuId,
				source: args.item.source === 'cart' ? 'cart' : 'favorite',
			});
		},
		removeWishlistItem: async (
			_: unknown,
			args: { email: string; productId: string; skuId: string },
		): Promise<NormalizedWishlist> => {
			return removeWishlistItem(args.email, {
				productId: args.productId,
				skuId: args.skuId,
			});
		},
	},
};
