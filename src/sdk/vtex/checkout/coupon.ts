import { BASE_URL } from '../../../constants';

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

export interface ApplyOrderFormCouponResult extends OrderFormTotals {
	messages: OrderFormCouponMessage[];
}

interface OrderFormPayload {
	marketingData?: { coupon?: string | null } | null;
	messages?: OrderFormCouponMessage[];
	totalizers?: OrderFormTotalizer[];
}

function couponFromOrderForm(orderForm: { marketingData?: { coupon?: string | null } | null }): string | null {
	const coupon = orderForm.marketingData?.coupon;
	return coupon && coupon.trim() ? coupon : null;
}

function totalizerValue(totalizers: OrderFormTotalizer[] | undefined, id: string): number {
	return totalizers?.find((t) => t.id === id)?.value ?? 0;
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

async function fetchOrderForm(orderFormId: string): Promise<OrderFormPayload | null> {
	const id = orderFormId.trim();

	if (!id) {
		return null;
	}

	const response = await fetch(`${BASE_URL}/api/checkout/pub/orderForm/${id}`, {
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

	const response = await fetch(`${BASE_URL}/api/checkout/pub/orderForm/${id}/coupons`, {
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
