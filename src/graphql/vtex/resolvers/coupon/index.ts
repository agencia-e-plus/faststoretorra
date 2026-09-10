import {
	applyOrderFormCoupon,
	getOrderFormCoupon,
	getOrderFormSnapshot,
	getOrderFormTotals,
} from '../../../../sdk/vtex/checkout/coupon';
import { masterdataCouponExists } from '../../../../sdk/vtex/masterdata/coupon';

export const couponResolver = {
	Query: {
		masterdataCouponExists: async (_: unknown, args: { name: string }): Promise<boolean> => {
			return masterdataCouponExists(args.name);
		},
		orderFormCoupon: async (_: unknown, args: { orderFormId: string }): Promise<string | null> => {
			return getOrderFormCoupon(args.orderFormId);
		},
		orderFormTotals: async (_: unknown, args: { orderFormId: string }) => {
			return getOrderFormTotals(args.orderFormId);
		},
		orderFormSnapshot: async (_: unknown, args: { orderFormId: string }) => {
			return getOrderFormSnapshot(args.orderFormId);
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
