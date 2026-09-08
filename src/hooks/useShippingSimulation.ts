import { useLazyQuery_unstable as useLazyQuery } from 'src/faststore/experimental';
import {
	ClientShippingSimulationQueryDocument,
	ClientShippingSimulationQueryQuery,
	ClientShippingSimulationQueryQueryVariables,
} from 'src/faststore/api';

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
