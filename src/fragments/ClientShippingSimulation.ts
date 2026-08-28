import { gql } from '@faststore/core/api';

export const fragment = gql(`
	fragment ClientShippingSimulation on Query {
		shipping(items: $items, postalCode: $postalCode, country: $country) {
			logisticsInfo {
				slas {
					id
					name
					carrier
					price
					shippingEstimate
					localizedEstimates
					deliveryChannel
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
`);
