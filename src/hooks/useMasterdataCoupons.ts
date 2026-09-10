import { useCallback } from 'react';

import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import { APPLY_ORDER_FORM_COUPON_MUTATION, MASTERDATA_COUPON_EXISTS_QUERY } from '../queries/vtex/coupon';
import { useOrderFormTotalsStore } from './useOrderFormTotalsStore';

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

export interface OrderFormTotalsResult {
	coupon: string | null;
	discounts: number;
	itemsTotal: number;
}

export interface ApplyOrderFormCouponResult extends OrderFormTotalsResult {
	messages: OrderFormCouponMessage[];
}

interface ApplyOrderFormCouponData {
	applyOrderFormCoupon: ApplyOrderFormCouponResult;
}

interface ApplyOrderFormCouponVariables {
	orderFormId: string;
	text: string;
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

export function useApplyOrderFormCoupon() {
	const setTotals = useOrderFormTotalsStore((state) => state.setTotals);
	const setSyncing = useOrderFormTotalsStore((state) => state.setSyncing);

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

			setSyncing(true);

			try {
				const result = await runApply({ orderFormId, text });
				const payload = result?.applyOrderFormCoupon;

				if (!payload) {
					throw new Error('Failed to apply coupon');
				}

				setTotals({
					coupon: payload.coupon,
					discounts: payload.discounts,
					itemsTotal: payload.itemsTotal,
				});

				return payload;
			} catch (err) {
				setSyncing(false);
				throw err;
			}
		},
		[runApply, setSyncing, setTotals],
	);

	return {
		applyCoupon,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}
