import { masterdataCouponExists } from '../../../../sdk/vtex/masterdata/coupon';

export const couponResolver = {
	Query: {
		masterdataCouponExists: async (_: unknown, args: { name: string }): Promise<boolean> => {
			return masterdataCouponExists(args.name);
		},
	},
};
