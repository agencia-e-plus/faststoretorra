import { gql } from '@faststore/graphql-utils';

export const fragment = gql`
	fragment ClientManyProducts on Query {
		search(
			first: $first
			after: $after
			sort: $sort
			term: $term
			selectedFacets: $selectedFacets
			sponsoredCount: $sponsoredCount
		) {
			products {
				pageInfo {
					totalCount
				}
				edges {
					node {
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
						customProperties {
							name
							originalName
							values
						}
						description
					}
				}
			}
		}
	}
`;
