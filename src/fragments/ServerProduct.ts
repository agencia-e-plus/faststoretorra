import { gql } from '@faststore/core/api';

export const fragment = gql(`
	fragment ServerProduct on Query {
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
			reviewsSummary {
				ratingValue
				reviewCount
				reviews {
					author
					datePublished
					reviewBody
					ratingValue
				}
			}
		}
	}
`);
