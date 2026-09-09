import { gql } from '@faststore/core/api';

export const SKU_AVAILABLE_QUANTITY_QUERY = gql(`
	query SkuAvailableQuantityQuery($skuId: String!, $sellerId: String!) {
		skuAvailableQuantity(skuId: $skuId, sellerId: $sellerId)
	}
`);
