import { gql } from '@faststore/graphql-utils';

export const fragment = gql`
	fragment ClientProduct on Query {
		product(locator: $locator) {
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
			customProperties {
				name
				originalName
				values
			}
			description
		}
	}
`;
