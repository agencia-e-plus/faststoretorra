import { useCallback, useEffect, useRef } from 'react';

import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import {
	APPLY_ORDER_FORM_COUPON_MUTATION,
	MASTERDATA_COUPON_EXISTS_QUERY,
	ORDER_FORM_COUPON_QUERY,
	ORDER_FORM_TOTALS_QUERY,
} from '../queries/vtex/coupon';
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

interface OrderFormCouponData {
	orderFormCoupon: string | null;
}

interface OrderFormCouponVariables {
	orderFormId: string;
}

interface OrderFormTotalsData {
	orderFormTotals: OrderFormTotalsResult | null;
}

interface OrderFormTotalsVariables {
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

export function useOrderFormTotals() {
	const setTotals = useOrderFormTotalsStore((state) => state.setTotals);
	const setSyncing = useOrderFormTotalsStore((state) => state.setSyncing);
	const clearTotals = useOrderFormTotalsStore((state) => state.clearTotals);

	const [runGet, { isLoading, error }] = useLazyQuery<OrderFormTotalsData, OrderFormTotalsVariables>(
		ORDER_FORM_TOTALS_QUERY,
		{ orderFormId: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const fetchTotals = useCallback(
		async (orderFormId: string): Promise<OrderFormTotalsResult | null> => {
			if (!orderFormId) {
				clearTotals();
				return null;
			}

			setSyncing(true);

			try {
				const result = await runGet({ orderFormId });
				const totals = result?.orderFormTotals;

				if (!totals) {
					clearTotals();
					return null;
				}

				setTotals({
					discounts: totals.discounts,
					itemsTotal: totals.itemsTotal,
				});

				return totals;
			} catch (err) {
				setSyncing(false);
				throw err;
			}
		},
		[clearTotals, runGet, setSyncing, setTotals],
	);

	return {
		fetchTotals,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}

/** Keeps minicart totals in sync with VTEX orderForm totalizers. */
export function useSyncOrderFormTotals(cartId: string | undefined, itemsSignature: string) {
	const setTotals = useOrderFormTotalsStore((state) => state.setTotals);
	const setSyncing = useOrderFormTotalsStore((state) => state.setSyncing);
	const clearTotals = useOrderFormTotalsStore((state) => state.clearTotals);

	const [runGet] = useLazyQuery<OrderFormTotalsData, OrderFormTotalsVariables>(
		ORDER_FORM_TOTALS_QUERY,
		{ orderFormId: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const runGetRef = useRef(runGet);
	runGetRef.current = runGet;

	useEffect(() => {
		if (!cartId || !itemsSignature) {
			clearTotals();
			return;
		}

		let cancelled = false;

		void (async () => {
			setSyncing(true);

			try {
				const result = await runGetRef.current({ orderFormId: cartId });

				if (cancelled) return;

				const totals = result?.orderFormTotals;

				if (!totals) {
					setSyncing(false);
					return;
				}

				// Empty/stale orderForm (itemsTotal 0) must not wipe a coupon
				// that was just applied — keep the last good totals.
				if (itemsSignature && totals.itemsTotal === 0) {
					setSyncing(false);
					return;
				}

				setTotals({
					discounts: totals.discounts,
					itemsTotal: totals.itemsTotal,
				});
			} catch {
				if (!cancelled) {
					setSyncing(false);
				}
			}
		})();

		return () => {
			cancelled = true;
		};
		// runGet identity from useLazyQuery is unstable — use ref instead.
		// eslint-disable-next-line react-hooks/exhaustive-deps -- sync only when cart/items change
	}, [cartId, itemsSignature, clearTotals, setSyncing, setTotals]);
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
