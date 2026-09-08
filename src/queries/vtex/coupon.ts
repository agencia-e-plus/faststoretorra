import {
	ApplyOrderFormCouponDocument,
	MasterdataCouponExistsDocument,
	OrderFormCouponDocument,
	OrderFormTotalsDocument,
} from 'src/faststore/api';

export const MASTERDATA_COUPON_EXISTS_QUERY = MasterdataCouponExistsDocument;
export const ORDER_FORM_COUPON_QUERY = OrderFormCouponDocument;
export const ORDER_FORM_TOTALS_QUERY = OrderFormTotalsDocument;
export const APPLY_ORDER_FORM_COUPON_MUTATION = ApplyOrderFormCouponDocument;
