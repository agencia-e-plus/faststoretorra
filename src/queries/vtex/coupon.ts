import { gql } from '@faststore/core/api';

export const MASTERDATA_COUPON_EXISTS_QUERY = gql(`
  query MasterdataCouponExists($name: String!) {
    masterdataCouponExists(name: $name)
  }
`);
