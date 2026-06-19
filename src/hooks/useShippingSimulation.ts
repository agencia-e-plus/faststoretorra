import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';
import {
	ClientShippingSimulationQueryDocument,
	ClientShippingSimulationQueryQuery,
	ClientShippingSimulationQueryQueryVariables,
} from '@faststore/core/api';

export const useShippingSimulation = () => {
	const [simulate] = useLazyQuery<ClientShippingSimulationQueryQuery, ClientShippingSimulationQueryQueryVariables>(
		ClientShippingSimulationQueryDocument,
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
