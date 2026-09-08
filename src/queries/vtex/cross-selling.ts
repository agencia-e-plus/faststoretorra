import { gql } from 'src/faststore/api';

export const GET_CROSS_SELLING_IDS_QUERY = gql(`
  query GetCrossSellingIds(
    $crossSellingType: CrossSellingType!
    $productId: ID!
  ) {
    getCrossSellingIds(
      crossSellingType: $crossSellingType
      productId: $productId
    )
  }
`);
