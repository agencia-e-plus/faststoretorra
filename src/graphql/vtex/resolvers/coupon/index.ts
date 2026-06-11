import { findMasterdataCouponNames } from '../../../../sdk/vtex/masterdata/coupon';

export const couponResolver = {
	Query: {
		masterdataCoupons: async (): Promise<string[]> => {
			return findMasterdataCouponNames();
		},
	},
};
