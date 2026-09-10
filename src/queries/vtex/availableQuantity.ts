import { gql } from '@faststore/core/api';

export const SKU_AVAILABLE_QUANTITY_QUERY = gql(`
	query SkuAvailableQuantityQuery($skuId: String!, $sellerId: String!) {
		skuAvailableQuantity(skuId: $skuId, sellerId: $sellerId)
	}
`);

export const SKU_AVAILABLE_QUANTITIES_QUERY = gql(`
	query SkuAvailableQuantitiesQuery($skuIds: [String!]!, $sellerId: String!) {
		skuAvailableQuantities(skuIds: $skuIds, sellerId: $sellerId) {
			skuId
			quantity
		}
	}
`);
