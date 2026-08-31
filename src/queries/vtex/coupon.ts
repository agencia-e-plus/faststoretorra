import { gql } from '@faststore/core/api';

export const MASTERDATA_COUPON_EXISTS_QUERY = gql(`
  query MasterdataCouponExists($name: String!) {
    masterdataCouponExists(name: $name)
  }
`);

export const ORDER_FORM_COUPON_QUERY = gql(`
  query OrderFormCoupon($orderFormId: String!) {
    orderFormCoupon(orderFormId: $orderFormId)
  }
`);

export const APPLY_ORDER_FORM_COUPON_MUTATION = gql(`
  mutation ApplyOrderFormCoupon($orderFormId: String!, $text: String!) {
    applyOrderFormCoupon(orderFormId: $orderFormId, text: $text) {
      coupon
      messages {
        code
        text
      }
    }
  }
`);
