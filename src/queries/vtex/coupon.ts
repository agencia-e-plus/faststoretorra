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

export const ORDER_FORM_TOTALS_QUERY = gql(`
  query OrderFormTotals($orderFormId: String!) {
    orderFormTotals(orderFormId: $orderFormId) {
      coupon
      discounts
      itemsTotal
    }
  }
`);

export const ORDER_FORM_SNAPSHOT_QUERY = gql(`
  query OrderFormSnapshot($orderFormId: String!) {
    orderFormSnapshot(orderFormId: $orderFormId) {
      orderFormId
      coupon
      discounts
      itemsTotal
      items {
        sku
        quantity
        seller
        price
        listPrice
        name
        skuName
        imageUrl
        detailUrl
        productId
        brandName
        productName
        categories
      }
    }
  }
`);

export const APPLY_ORDER_FORM_COUPON_MUTATION = gql(`
  mutation ApplyOrderFormCoupon($orderFormId: String!, $text: String!) {
    applyOrderFormCoupon(orderFormId: $orderFormId, text: $text) {
      coupon
      discounts
      itemsTotal
      messages {
        code
        text
      }
    }
  }
`);
