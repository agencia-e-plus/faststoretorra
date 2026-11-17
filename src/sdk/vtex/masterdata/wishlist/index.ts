import { BASE_URL } from '../../../../constants';
import { fetchWithTimeout } from '../../../../http-clients/fetchWithTimeout';
import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';

import type {
	NormalizedWishlist,
	WishlistDocument,
	WishlistItem,
	WishlistItemSource,
	WishlistStoredItem,
	WishlistStoredList,
} from './types';

export type {
	NormalizedWishlist,
	WishlistDocument,
	WishlistItem,
	WishlistItemSource,
	WishlistStoredItem,
	WishlistStoredList,
} from './types';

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
				source: item.Source === 'cart' ? 'cart' : 'favorite',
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

type OmsOrderSummary = { orderId: string; status?: string; creationDate?: string };
type OmsOrderDetail = { items?: { id?: string | number; productId?: string | number }[] };

const IGNORED_ORDER_STATUSES = new Set(['canceled', 'cancellation-requested', 'incomplete']);

async function omsFetch<T>(path: string): Promise<T | null> {
	const appKey = process.env.VTEX_APP_KEY;
	const appToken = process.env.VTEX_APP_TOKEN;
	if (!appKey || !appToken) return null;

	const response = await fetchWithTimeout(`${BASE_URL}${path}`, {
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
			'X-VTEX-API-AppKey': appKey,
			'X-VTEX-API-AppToken': appToken,
		},
	});

	if (!response.ok) return null;
	return (await response.json()) as T;
}

/** SKUs comprados pelo cliente em pedidos criados a partir de `since`. */
async function purchasedSkusSince(email: string, since: string): Promise<Map<string, string>> {
	const params = new URLSearchParams({
		q: email,
		f_creationDate: `creationDate:[${since} TO ${new Date().toISOString()}]`,
		per_page: '15',
	});
	const list = await omsFetch<{ list?: OmsOrderSummary[] }>(`/api/oms/pvt/orders?${params.toString()}`);
	const orders = (list?.list ?? []).filter((order) => !IGNORED_ORDER_STATUSES.has(order.status ?? ''));

	const details = await Promise.all(
		orders.map((order) =>
			omsFetch<OmsOrderDetail>(`/api/oms/pvt/orders/${encodeURIComponent(order.orderId)}`).catch(() => null),
		),
	);

	const skus = new Map<string, string>();
	details.forEach((detail, i) => {
		const date = orders[i].creationDate ?? '';
		for (const item of detail?.items ?? []) {
			if (item.id == null) continue;
			const key = String(item.id);
			if (date > (skus.get(key) ?? '')) skus.set(key, date);
		}
	});

	return skus;
}

/**
 * Itens que entraram pelo carrinho saem da lista quando o cliente os compra.
 * Falhas no OMS nunca quebram a leitura — a lista volta como está.
 */
async function removePurchasedCartItems(email: string, doc: WishlistDocument): Promise<WishlistDocument> {
	const current = wishlistList(doc)?.ListItems ?? [];
	const cartItems = current.filter((entry) => entry.Source === 'cart' && entry.AddedAt);
	if (cartItems.length === 0) return doc;

	const since = cartItems.map((entry) => entry.AddedAt as string).sort()[0];

	try {
		const purchased = await purchasedSkusSince(email, since);
		if (purchased.size === 0) return doc;

		const next = current.filter((entry) => {
			if (entry.Source !== 'cart') return true;
			const boughtAt = purchased.get(String(entry.Sku));
			return !(boughtAt && boughtAt >= (entry.AddedAt ?? ''));
		});
		if (next.length === current.length) return doc;

		await saveListItems(email, doc, next);
		return { ...doc, ListItemsWrapper: replaceWishlistItems(doc, next) };
	} catch {
		return doc;
	}
}

export async function getWishlistByEmail(email: string): Promise<NormalizedWishlist> {
	const normalizedEmail = normalizeWishlistEmail(email);
	const found = normalizedEmail ? await findDocumentByEmail(normalizedEmail) : null;
	const doc = found ? await removePurchasedCartItems(normalizedEmail, found) : null;

	return normalizeWishlist(normalizedEmail, doc);
}

export async function addWishlistItem(
	email: string,
	item: { productId: string; skuId: string; source?: WishlistItemSource },
): Promise<NormalizedWishlist> {
	const normalizedEmail = normalizeWishlistEmail(email);
	const doc = await findDocumentByEmail(normalizedEmail);
	const current = doc ? [...(wishlistList(doc)?.ListItems ?? [])] : [];
	const index = current.findIndex(
		(entry) => String(entry.ProductId) === item.productId && String(entry.Sku) === item.skuId,
	);
	const source = item.source ?? 'favorite';

	if (index === -1) {
		current.push({
			Id: nextItemId(current),
			ProductId: item.productId,
			Sku: item.skuId,
			Title: null,
			...(source === 'cart' ? { Source: 'cart', AddedAt: new Date().toISOString() } : {}),
		});
		await saveListItems(normalizedEmail, doc, current);
	} else if (source === 'favorite' && current[index].Source === 'cart') {
		// Favoritar de propósito um item que veio do carrinho o promove a favorito.
		current[index] = { ...current[index], Source: null, AddedAt: null };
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
