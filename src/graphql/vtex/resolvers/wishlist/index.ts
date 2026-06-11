import {
	createWishlistDocument,
	deleteWishlistDocument,
	findWishlistDocumentByKeys,
	findWishlistDocumentsByUserId,
	isSameWishlistItem,
	normalizeWishlist,
} from '../../../../sdk/vtex/masterdata/wishlist';

import type { NormalizedWishlist, WishlistItem } from './types';

export const wishlistResolver = {
	Query: {
		wishlist: async (_: unknown, args: { userId: string }): Promise<NormalizedWishlist | null> => {
			const docs = await findWishlistDocumentsByUserId(args.userId);

			if (docs.length === 0) {
				return {
					id: null,
					userId: args.userId,
					items: [],
				};
			}

			return normalizeWishlist(args.userId, docs);
		},
	},
	Mutation: {
		addWishlistItem: async (
			_: unknown,
			args: { userId: string; item: { productId: string; skuId: string } },
		): Promise<NormalizedWishlist> => {
			const { userId, item } = args;
			const existingDocs = await findWishlistDocumentsByUserId(userId);
			const nextItem: WishlistItem = {
				userId,
				productId: item.productId,
				skuId: item.skuId,
			};

			const already = existingDocs.some((d) =>
				isSameWishlistItem({ userId: d.userId, productId: d.productId, skuId: d.skuId }, nextItem),
			);

			if (!already) {
				const created = await createWishlistDocument({
					userId,
					productId: item.productId,
					skuId: item.skuId,
				});

				if (!created) {
					throw new Error('Failed to create wishlist document in Master Data');
				}
			}

			const docs = await findWishlistDocumentsByUserId(userId);

			return normalizeWishlist(userId, docs);
		},
		removeWishlistItem: async (
			_: unknown,
			args: { userId: string; productId: string; skuId: string },
		): Promise<NormalizedWishlist> => {
			const { userId, productId, skuId } = args;
			const doc = await findWishlistDocumentByKeys(userId, productId, skuId);

			if (doc?.id) {
				await deleteWishlistDocument(doc.id);
			}

			const docs = await findWishlistDocumentsByUserId(userId);

			return normalizeWishlist(userId, docs);
		},
	},
};
