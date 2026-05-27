import { gql } from '@faststore/core/api';

export const SIMULATE_SHIPPING_QUERY = gql(`
  query ClientShippingSimulationQuery($postalCode: String!, $country: String!, $items: [IShippingItem!]!) {
	...ClientShippingSimulation
	shipping(items: $items, postalCode: $postalCode, country: $country) {
		logisticsInfo {
			slas {
				carrier
				price
				availableDeliveryWindows {
					startDateUtc
					endDateUtc
					price
					listPrice
				}
				shippingEstimate
				localizedEstimates
				deliveryChannel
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
