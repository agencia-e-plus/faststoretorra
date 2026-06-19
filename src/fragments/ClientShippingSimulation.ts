import { gql } from '@faststore/graphql-utils';

export const fragment = gql`
	fragment ClientShippingSimulation on Query {
		shipping(items: $items, postalCode: $postalCode, country: $country) {
			logisticsInfo {
				slas {
					id
					name
					pickupPointId
					pickupDistance
					pickupStoreInfo {
						friendlyName
					}
				}
			}
			address {
				city
				neighborhood
				state
			}
		}
	}
`;
