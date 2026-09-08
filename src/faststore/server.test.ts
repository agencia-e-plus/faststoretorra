import { expect, test } from 'bun:test';
import { coerceInputValue, type GraphQLInputType } from 'graphql';

import { ServerProductQueryDocument } from '../../api/graphql';
import { execute, getFinalAPISchema } from './server';

test('executes a persisted operation against the local schema', async () => {
	const result = await execute<{}, { __typename: string }>({
		operation: ServerProductQueryDocument,
		variables: {},
		query: 'query ServerProductQuery { __typename }',
	});

	expect(result.errors).toEqual([]);
	expect(result.data).toEqual({ __typename: 'Query' });
});

test('cart validation input uses the StoreProduct input contract', () => {
	const schema = getFinalAPISchema();
	const cartType = schema.getType('IStoreCart');
	const errors: string[] = [];

	coerceInputValue(
		{
			order: {
				orderNumber: '',
				shouldSplitItem: true,
				acceptedOffer: [
					{
						price: 10,
						listPrice: 20,
						quantity: 1,
						seller: { identifier: '1' },
						itemOffered: { sku: '1', name: 'Product', image: [], additionalProperty: [] },
					},
				],
			},
		},
		cartType as GraphQLInputType,
		(_path, _invalidValue, error) => errors.push(error.message),
	);

	expect(errors).toEqual([]);
});
