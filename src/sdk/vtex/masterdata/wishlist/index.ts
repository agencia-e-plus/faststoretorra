import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';
import { mdWhereEquals } from '../utils';

import type { NormalizedWishlist, WishlistItem, WishlistItemDocument } from './types';

export type { NormalizedWishlist, WishlistItem, WishlistItemDocument } from './types';

const WISHLIST_ENTITY = 'wishlist';

async function searchDocuments(where: string): Promise<WishlistItemDocument[]> {
	const masterData = new VtexMasterDataHttpClient();
	const params = new URLSearchParams({
		_fields: 'id,userId,productId,skuId',
		_where: where,
		_sort: 'id DESC',
	});

	const docs = await masterData.fetch<WishlistItemDocument[]>(WISHLIST_ENTITY, `/search?${params.toString()}`);

	if (!docs || !Array.isArray(docs)) {
		return [];
	}

	return docs;
}

export async function findWishlistDocumentsByUserId(userId: string): Promise<WishlistItemDocument[]> {
	return searchDocuments(mdWhereEquals('userId', userId));
}

export async function findWishlistDocumentByKeys(
	userId: string,
	productId: string,
	skuId: string,
): Promise<WishlistItemDocument | null> {
	const where = [
		mdWhereEquals('userId', userId),
		mdWhereEquals('productId', productId),
		mdWhereEquals('skuId', skuId),
	].join(' AND ');

	const docs = await searchDocuments(where);

	return docs[0] ?? null;
}

export async function createWishlistDocument(
	document: Pick<WishlistItemDocument, 'userId' | 'productId' | 'skuId'>,
): Promise<WishlistItemDocument | null> {
	const masterData = new VtexMasterDataHttpClient();

	return masterData.fetch<WishlistItemDocument>(WISHLIST_ENTITY, '/documents', {
		method: 'POST',
		data: document,
	});
}

export async function deleteWishlistDocument(documentId: string): Promise<void> {
	const masterData = new VtexMasterDataHttpClient();

	await masterData.fetch(WISHLIST_ENTITY, `/documents/${documentId}`, {
		method: 'DELETE',
	});
}

export function normalizeWishlist(userId: string, docs: WishlistItemDocument[]): NormalizedWishlist {
	const items: WishlistItem[] = docs.map((d) => ({
		id: d.id,
		userId: d.userId,
		productId: d.productId,
		skuId: d.skuId,
	}));

	return {
		id: null,
		userId,
		items,
	};
}

export function isSameWishlistItem(a: WishlistItem, b: WishlistItem): boolean {
	return a.productId === b.productId && a.skuId === b.skuId;
}
