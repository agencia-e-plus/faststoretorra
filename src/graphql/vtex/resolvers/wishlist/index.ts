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
			args: { email: string; item: { productId: string; skuId: string } },
		): Promise<NormalizedWishlist> => {
			return addWishlistItem(args.email, args.item);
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
