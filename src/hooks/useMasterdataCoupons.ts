import { useCallback } from 'react';

import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import {
	APPLY_ORDER_FORM_COUPON_MUTATION,
	MASTERDATA_COUPON_EXISTS_QUERY,
	ORDER_FORM_COUPON_QUERY,
} from '../queries/vtex/coupon';

interface MasterdataCouponExistsData {
	masterdataCouponExists: boolean;
}

interface MasterdataCouponExistsVariables {
	name: string;
}

export interface OrderFormCouponMessage {
	code?: string | null;
	text?: string | null;
}

export interface ApplyOrderFormCouponResult {
	coupon: string | null;
	messages: OrderFormCouponMessage[];
}

interface ApplyOrderFormCouponData {
	applyOrderFormCoupon: ApplyOrderFormCouponResult;
}

interface ApplyOrderFormCouponVariables {
	orderFormId: string;
	text: string;
}

interface OrderFormCouponData {
	orderFormCoupon: string | null;
}

interface OrderFormCouponVariables {
	orderFormId: string;
}

export function useMasterdataCouponCheck() {
	const [runCheck, { isLoading, error }] = useLazyQuery<MasterdataCouponExistsData, MasterdataCouponExistsVariables>(
		MASTERDATA_COUPON_EXISTS_QUERY,
		{ name: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const checkCouponExists = useCallback(
		async (name: string): Promise<boolean> => {
			const trimmed = name.trim();

			if (!trimmed) {
				return false;
			}

			const result = await runCheck({ name: trimmed });

			return Boolean(result?.masterdataCouponExists);
		},
		[runCheck],
	);

	return {
		checkCouponExists,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}

export function useOrderFormCoupon() {
	const [runGet, { isLoading, error }] = useLazyQuery<OrderFormCouponData, OrderFormCouponVariables>(
		ORDER_FORM_COUPON_QUERY,
		{ orderFormId: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const getCoupon = useCallback(
		async (orderFormId: string): Promise<string | null> => {
			if (!orderFormId) {
				return null;
			}

			const result = await runGet({ orderFormId });
			const coupon = result?.orderFormCoupon;

			return coupon && coupon.trim() ? coupon : null;
		},
		[runGet],
	);

	return {
		getCoupon,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}

export function useApplyOrderFormCoupon() {
	const [runApply, { isLoading, error }] = useLazyQuery<ApplyOrderFormCouponData, ApplyOrderFormCouponVariables>(
		APPLY_ORDER_FORM_COUPON_MUTATION,
		{ orderFormId: '', text: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const applyCoupon = useCallback(
		async (orderFormId: string, text: string): Promise<ApplyOrderFormCouponResult> => {
			if (!orderFormId) {
				throw new Error('Cart ID is not available');
			}

			const result = await runApply({ orderFormId, text });
			const payload = result?.applyOrderFormCoupon;

			if (!payload) {
				throw new Error('Failed to apply coupon');
			}

			return payload;
		},
		[runApply],
	);

	return {
		applyCoupon,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}
