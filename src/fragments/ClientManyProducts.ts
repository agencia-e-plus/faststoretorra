import { gql } from '@faststore/core/api';

export const fragment = gql(`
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
						seo {
							canonical
						}
						breadcrumbList {
							itemListElement {
								name
								item
								position
							}
							numberOfItems
						}
						isVariantOf {
							skuVariants {
								allVariantProducts {
									productID
									offers {
										offers {
											availability
											quantity
											seller {
												identifier
											}
										}
									}
								}
							}
						}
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
`);
