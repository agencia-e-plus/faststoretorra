import { BASE_URL } from '../../../constants';

export interface OrderFormCouponMessage {
	code?: string | null;
	text?: string | null;
}

export interface ApplyOrderFormCouponResult {
	coupon: string | null;
	messages: OrderFormCouponMessage[];
}

function couponFromOrderForm(orderForm: { marketingData?: { coupon?: string | null } | null }): string | null {
	const coupon = orderForm.marketingData?.coupon;
	return coupon && coupon.trim() ? coupon : null;
}

/**
 * Reads the coupon currently attached to a VTEX orderForm.
 * Must run server-side — browser calls to checkout fail CORS from non-store origins.
 */
export async function getOrderFormCoupon(orderFormId: string): Promise<string | null> {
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
		throw new Error(`Failed to read orderForm coupon (${response.status}): ${body}`);
	}

	const orderForm = (await response.json()) as {
		marketingData?: { coupon?: string | null } | null;
	};

	return couponFromOrderForm(orderForm);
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

	const orderForm = (await response.json()) as {
		marketingData?: { coupon?: string | null };
		messages?: OrderFormCouponMessage[];
	};

	return {
		coupon: couponFromOrderForm(orderForm),
		messages: orderForm.messages ?? [],
	};
}
