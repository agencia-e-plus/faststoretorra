import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';

import type {
	NormalizedWishlist,
	WishlistDocument,
	WishlistItem,
	WishlistStoredItem,
	WishlistStoredList,
} from './types';

export type { NormalizedWishlist, WishlistDocument, WishlistItem, WishlistStoredItem, WishlistStoredList } from './types';

const WISHLIST_ENTITY = 'wishlist';
const WISHLIST_SCHEMA = 'wishlist';
const WISHLIST_LIST_NAME = 'Wishlist';

export function normalizeWishlistEmail(email: string): string {
	return email.trim().toLowerCase();
}

function parseLists(value: WishlistDocument['ListItemsWrapper']): WishlistStoredList[] {
	if (Array.isArray(value)) return value;

	if (typeof value === 'string' && value) {
		try {
			const parsed = JSON.parse(value) as unknown;
			return Array.isArray(parsed) ? (parsed as WishlistStoredList[]) : [];
		} catch {
			return [];
		}
	}

	return [];
}

function wishlistList(doc: WishlistDocument): WishlistStoredList | undefined {
	return parseLists(doc.ListItemsWrapper).find((list) => list.Name === WISHLIST_LIST_NAME);
}

function pickDocument(docs: WishlistDocument[]): WishlistDocument | null {
	if (docs.length === 0) return null;

	return docs.find((doc) => wishlistList(doc)) ?? docs[0];
}

async function findDocumentByEmail(email: string): Promise<WishlistDocument | null> {
	const masterData = new VtexMasterDataHttpClient();
	const params = new URLSearchParams({
		_schema: WISHLIST_SCHEMA,
		_fields: 'id,email,ListItemsWrapper',
		_where: `email=${normalizeWishlistEmail(email)}`,
	});

	const docs = await masterData.fetch<WishlistDocument[]>(WISHLIST_ENTITY, `/search?${params.toString()}`);

	if (!docs || !Array.isArray(docs)) return null;

	return pickDocument(docs);
}

function toWishlistItems(email: string, doc: WishlistDocument | null): WishlistItem[] {
	const stored = doc ? (wishlistList(doc)?.ListItems ?? []) : [];

	return stored.flatMap((item) => {
		const productId = item.ProductId == null ? '' : String(item.ProductId);
		const skuId = item.Sku == null ? '' : String(item.Sku);

		if (!productId || !skuId) return [];

		return [
			{
				id: item.Id == null ? undefined : String(item.Id),
				userId: email,
				productId,
				skuId,
			},
		];
	});
}

export function normalizeWishlist(email: string, doc: WishlistDocument | null): NormalizedWishlist {
	const normalizedEmail = normalizeWishlistEmail(email);

	return {
		id: doc?.id ?? null,
		userId: normalizedEmail,
		items: toWishlistItems(normalizedEmail, doc),
	};
}

function nextItemId(items: WishlistStoredItem[]): number {
	return items.reduce((max, item) => Math.max(max, Number(item.Id) || 0), -1) + 1;
}

function replaceWishlistItems(doc: WishlistDocument, items: WishlistStoredItem[]): WishlistStoredList[] {
	const lists = [...parseLists(doc.ListItemsWrapper)];
	const index = lists.findIndex((list) => list.Name === WISHLIST_LIST_NAME);
	const nextList: WishlistStoredList = {
		...(index === -1 ? { IsPublic: false } : lists[index]),
		Name: WISHLIST_LIST_NAME,
		ListItems: items,
	};

	if (index === -1) {
		lists.push(nextList);
		return lists;
	}

	lists[index] = nextList;
	return lists;
}

async function saveListItems(email: string, doc: WishlistDocument | null, items: WishlistStoredItem[]): Promise<void> {
	const masterData = new VtexMasterDataHttpClient();
	const normalizedEmail = normalizeWishlistEmail(email);

	const schema = `?_schema=${WISHLIST_SCHEMA}`;

	if (!doc?.id) {
		await masterData.fetch(WISHLIST_ENTITY, `/documents${schema}`, {
			method: 'POST',
			data: {
				email: normalizedEmail,
				ListItemsWrapper: [
					{
						Name: WISHLIST_LIST_NAME,
						IsPublic: false,
						ListItems: items,
					},
				],
			},
		});
		return;
	}

	await masterData.fetch(WISHLIST_ENTITY, `/documents/${doc.id}${schema}`, {
		method: 'PATCH',
		data: {
			ListItemsWrapper: replaceWishlistItems(doc, items),
		},
	});
}

export async function getWishlistByEmail(email: string): Promise<NormalizedWishlist> {
	const normalizedEmail = normalizeWishlistEmail(email);
	const doc = normalizedEmail ? await findDocumentByEmail(normalizedEmail) : null;

	return normalizeWishlist(normalizedEmail, doc);
}

export async function addWishlistItem(
	email: string,
	item: { productId: string; skuId: string },
): Promise<NormalizedWishlist> {
	const normalizedEmail = normalizeWishlistEmail(email);
	const doc = await findDocumentByEmail(normalizedEmail);
	const current = doc ? [...(wishlistList(doc)?.ListItems ?? [])] : [];
	const already = current.some(
		(entry) => String(entry.ProductId) === item.productId && String(entry.Sku) === item.skuId,
	);

	if (!already) {
		current.push({
			Id: nextItemId(current),
			ProductId: item.productId,
			Sku: item.skuId,
			Title: null,
		});
		await saveListItems(normalizedEmail, doc, current);
	}

	return getWishlistByEmail(normalizedEmail);
}

export async function removeWishlistItem(
	email: string,
	item: { productId: string; skuId: string },
): Promise<NormalizedWishlist> {
	const normalizedEmail = normalizeWishlistEmail(email);
	const doc = await findDocumentByEmail(normalizedEmail);

	if (!doc) return normalizeWishlist(normalizedEmail, null);

	const current = wishlistList(doc)?.ListItems ?? [];
	const next = current.filter(
		(entry) => !(String(entry.ProductId) === item.productId && String(entry.Sku) === item.skuId),
	);

	if (next.length !== current.length) {
		await saveListItems(normalizedEmail, doc, next);
	}

	return getWishlistByEmail(normalizedEmail);
}

export function isSameWishlistItem(a: WishlistItem, b: WishlistItem): boolean {
	return a.productId === b.productId && a.skuId === b.skuId;
}
