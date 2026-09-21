import {
	applyOrderFormCoupon,
	getOrderFormCoupon,
	getOrderFormSnapshot,
	getOrderFormTotals,
} from '../../../../sdk/vtex/checkout/coupon';
import { masterdataCouponExists } from '../../../../sdk/vtex/masterdata/coupon';
import { resolveOrFallback } from '../resolveOrFallback';

export const couponResolver = {
	Query: {
		// A stalled Master Data / Checkout upstream degrades the coupon read to a safe
		// default instead of breaking the cart page; the apply mutation still surfaces errors.
		masterdataCouponExists: async (_: unknown, args: { name: string }): Promise<boolean> => {
			return resolveOrFallback('masterdataCouponExists', false, () => masterdataCouponExists(args.name));
		},
		orderFormCoupon: async (_: unknown, args: { orderFormId: string }): Promise<string | null> => {
			return resolveOrFallback('orderFormCoupon', null, () => getOrderFormCoupon(args.orderFormId));
		},
		orderFormTotals: async (_: unknown, args: { orderFormId: string }) => {
			return resolveOrFallback('orderFormTotals', null, () => getOrderFormTotals(args.orderFormId));
		},
		orderFormSnapshot: async (_: unknown, args: { orderFormId: string }) => {
			return resolveOrFallback('orderFormSnapshot', null, () => getOrderFormSnapshot(args.orderFormId));
		},
	},
	Mutation: {
		applyOrderFormCoupon: async (
			_: unknown,
			args: { orderFormId: string; text: string },
		): Promise<{
			coupon: string | null;
			discounts: number;
			itemsTotal: number;
			messages: Array<{ code?: string | null; text?: string | null }>;
		}> => {
			return applyOrderFormCoupon(args.orderFormId, args.text);
		},
	},
};
