import { gql } from '@faststore/graphql-utils';

export const fragment = gql`
	fragment CustomProductSummary_product on StoreProduct {
		...ProductSummary_product
		offers {
			lowPrice
			lowPriceWithTaxes
			offers {
				availability
				price
				listPrice
				listPriceWithTaxes
				priceWithTaxes
				quantity
				seller {
					identifier
				}
				priceSpecification {
					priceComponentType
					priceType
					billingDuration
					billingIncrement
				}
			}
		}
	}
`;
