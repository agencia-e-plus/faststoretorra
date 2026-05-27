import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';
import { ClientShippingSimulationQueryQuery, ClientShippingSimulationQueryQueryVariables } from '@faststore/core/api';
import { SIMULATE_SHIPPING_QUERY } from '../queries/vtex/shipping';

export const useShippingSimulation = () => {
	const [simulate] = useLazyQuery<ClientShippingSimulationQueryQuery, ClientShippingSimulationQueryQueryVariables>(
		SIMULATE_SHIPPING_QUERY,
		{
			postalCode: '',
			country: 'BRA',
			items: [
				{
					id: '',
					quantity: 1,
					seller: '',
				},
			],
		},
	);

	return { simulate };
};
