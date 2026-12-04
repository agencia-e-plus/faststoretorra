import { CHECKOUT_BASE_URL } from '../../../constants';
import { fetchWithTimeout } from '../../../http-clients/fetchWithTimeout';
import { stripSkuSuffix } from '../../analytics/item';

export interface OrderFormCouponMessage {
	code?: string | null;
	text?: string | null;
}

export interface OrderFormTotalizer {
	id: string;
	name?: string;
	value: number;
}

export interface OrderFormTotals {
	coupon: string | null;
	/** Absolute discount amount in currency units (e.g. BRL). */
	discounts: number;
	/** Items subtotal after item-level promos, before coupon (currency units). */
	itemsTotal: number;
}

export interface OrderFormItem {
	sku: string;
	quantity: number;
	seller: string;
	price: number;
	listPrice: number;
	name: string | null;
	skuName: string | null;
	imageUrl: string | null;
	detailUrl: string | null;
	productId: string | null;
	brandName: string | null;
	/** Nome do produto sem o sufixo do SKU (tamanho). */
	productName: string | null;
	/** Árvore de categorias do produto, da raiz para a folha. */
	categories: string[];
}

export interface OrderFormSnapshot extends OrderFormTotals {
	orderFormId: string;
	items: OrderFormItem[];
}

export interface ApplyOrderFormCouponResult extends OrderFormTotals {
	messages: OrderFormCouponMessage[];
}

interface OrderFormPayloadItem {
	id?: string | number;
	productId?: string;
	name?: string;
	skuName?: string;
	quantity?: number;
	seller?: string | number;
	price?: number;
	listPrice?: number;
	sellingPrice?: number;
	manualPrice?: number | null;
	priceDefinition?: {
		calculatedSellingPrice?: number;
		total?: number;
		sellingPrices?: Array<{ value?: number; quantity?: number }>;
	};
	imageUrl?: string;
	detailUrl?: string;
	additionalInfo?: { brandName?: string };
	/** Ex.: "/1/12/33/" */
	productCategoryIds?: string;
	/** Ex.: { "1": "Calçados", "12": "Masculino Calçados", "33": "Tênis" } */
	productCategories?: Record<string, string>;
}

interface OrderFormPayload {
	orderFormId?: string;
	marketingData?: { coupon?: string | null } | null;
	messages?: OrderFormCouponMessage[];
	totalizers?: OrderFormTotalizer[];
	items?: OrderFormPayloadItem[];
}

function couponFromOrderForm(orderForm: { marketingData?: { coupon?: string | null } | null }): string | null {
	const coupon = orderForm.marketingData?.coupon;
	return coupon && coupon.trim() ? coupon : null;
}

function totalizerValue(totalizers: OrderFormTotalizer[] | undefined, id: string): number {
	return totalizers?.find((t) => t.id === id)?.value ?? 0;
}

function toAbsoluteUrl(url?: string | null): string | null {
	if (!url) return null;
	if (url.startsWith('//')) return `https:${url}`;
	return url;
}

function centsToAmount(value?: number): number {
	return typeof value === 'number' ? value / 100 : 0;
}

/** Unit selling price in cents — prefers priceDefinition, then sellingPrice, manualPrice, price. */
function unitSellingPriceCents(item: OrderFormPayloadItem): number {
	const fromDefinition = item.priceDefinition?.calculatedSellingPrice;
	if (typeof fromDefinition === 'number') return fromDefinition;

	if (typeof item.sellingPrice === 'number') return item.sellingPrice;

	if (typeof item.manualPrice === 'number') return item.manualPrice;

	if (typeof item.price === 'number') return item.price;

	return 0;
}

/** Parses VTEX orderForm totalizers into display-friendly currency values. */
export function parseOrderFormTotals(orderForm: OrderFormPayload): OrderFormTotals {
	const totalizers = orderForm.totalizers ?? [];
	const discountsRaw = totalizerValue(totalizers, 'Discounts');
	const itemsRaw = totalizerValue(totalizers, 'Items');

	return {
		coupon: couponFromOrderForm(orderForm),
		discounts: discountsRaw ? Math.abs(discountsRaw) / 100 : 0,
		itemsTotal: itemsRaw / 100,
	};
}

function categoriesFromOrderFormItem(item: OrderFormPayloadItem): string[] {
	const names = item.productCategories ?? {};
	const ids = (item.productCategoryIds ?? '').split('/').filter(Boolean);

	return ids.map((id) => names[id]).filter((name): name is string => Boolean(name?.trim()));
}

export function parseOrderFormItems(orderForm: OrderFormPayload): OrderFormItem[] {
	return (orderForm.items ?? [])
		.filter((item) => item.id != null && (item.quantity ?? 0) > 0)
		.map((item) => ({
			sku: String(item.id),
			quantity: item.quantity ?? 0,
			seller: String(item.seller ?? '1'),
			price: centsToAmount(unitSellingPriceCents(item)),
			listPrice: centsToAmount(item.listPrice ?? item.price),
			name: item.name ?? null,
			skuName: item.skuName ?? null,
			imageUrl: toAbsoluteUrl(item.imageUrl),
			detailUrl: item.detailUrl ?? null,
			productId: item.productId ?? null,
			brandName: item.additionalInfo?.brandName ?? null,
			productName: stripSkuSuffix(item.name, item.skuName),
			categories: categoriesFromOrderFormItem(item),
		}));
}

export function parseOrderFormSnapshot(orderForm: OrderFormPayload, fallbackId: string): OrderFormSnapshot {
	return {
		orderFormId: orderForm.orderFormId || fallbackId,
		...parseOrderFormTotals(orderForm),
		items: parseOrderFormItems(orderForm),
	};
}

async function fetchOrderForm(orderFormId: string): Promise<OrderFormPayload | null> {
	const id = orderFormId.trim();

	if (!id) {
		return null;
	}

	const response = await fetchWithTimeout(`${CHECKOUT_BASE_URL}/api/checkout/pub/orderForm/${id}`, {
		method: 'GET',
		headers: {
			Accept: 'application/json',
		},
	});

	if (response.status === 404) {
		return null;
	}

	if (!response.ok) {
		const body = await response.text();
		throw new Error(`Failed to read orderForm (${response.status}): ${body}`);
	}

	return (await response.json()) as OrderFormPayload;
}

/**
 * Reads coupon and totals from a VTEX orderForm.
 * Must run server-side — browser calls to checkout fail CORS from non-store origins.
 */
export async function getOrderFormTotals(orderFormId: string): Promise<OrderFormTotals | null> {
	const orderForm = await fetchOrderForm(orderFormId);

	if (!orderForm) {
		return null;
	}

	return parseOrderFormTotals(orderForm);
}

/**
 * Reads items, coupon and totalizers from a VTEX orderForm.
 * Must run server-side — browser calls to checkout fail CORS from non-store origins.
 */
export async function getOrderFormSnapshot(orderFormId: string): Promise<OrderFormSnapshot | null> {
	const orderForm = await fetchOrderForm(orderFormId);

	if (!orderForm) {
		return null;
	}

	return parseOrderFormSnapshot(orderForm, orderFormId);
}

/**
 * Reads the coupon currently attached to a VTEX orderForm.
 * Must run server-side — browser calls to checkout fail CORS from non-store origins.
 */
export async function getOrderFormCoupon(orderFormId: string): Promise<string | null> {
	const totals = await getOrderFormTotals(orderFormId);

	return totals?.coupon ?? null;
}

/**
 * Applies (or clears) a coupon on a VTEX orderForm via Checkout API.
 * Must run server-side — browser calls to storeUrl fail CORS from localhost / non-store origins.
 */
export async function applyOrderFormCoupon(orderFormId: string, text: string): Promise<ApplyOrderFormCouponResult> {
	const id = orderFormId.trim();

	if (!id) {
		throw new Error('Cart ID is not available');
	}

	const response = await fetchWithTimeout(`${CHECKOUT_BASE_URL}/api/checkout/pub/orderForm/${id}/coupons`, {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ text }),
	});

	if (!response.ok) {
		const body = await response.text();
		throw new Error(`Failed to apply coupon (${response.status}): ${body}`);
	}

	const orderForm = (await response.json()) as OrderFormPayload;

	return {
		...parseOrderFormTotals(orderForm),
		messages: orderForm.messages ?? [],
	};
}
