import { gql } from '@faststore/core/api';

export const GET_MASTERDATA_COUPONS_QUERY = gql(`
  query MasterdataCoupons {
    masterdataCoupons
  }
`);
