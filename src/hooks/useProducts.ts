import { SearchProps, parseSearchProps } from '../sdk/vtex/search';
import { Product } from '../sdk/vtex/product';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import {
	ClientManyProductsQueryDocument,
	type ClientManyProductsQueryQuery,
	type ClientManyProductsQueryQueryVariables,
} from '@faststore/core/api';

type QueryOptions = Parameters<typeof useQuery<ClientManyProductsQueryQuery, ClientManyProductsQueryQueryVariables>>[2];

export const useProductsQuery = (variables: ClientManyProductsQueryQueryVariables, options?: QueryOptions) => {
	return useQuery<ClientManyProductsQueryQuery, ClientManyProductsQueryQueryVariables>(
		ClientManyProductsQueryDocument,
		variables,
		options,
	);
};

export type UseProductsResult = {
	isLoading: boolean;
	products: Product[];
	totalCount: number;
};

export const useProducts = (searchProps?: SearchProps): UseProductsResult => {
	const mergedVariables = parseSearchProps(searchProps);

	const { data, isLoading, error } = useProductsQuery(mergedVariables, {
		fallbackData: null,
		doNotRun: false,
	});

	if (error) throw error;

	const { search } = data ?? {};
	const { products: productsData } = search ?? {};
	const { pageInfo, edges = [] } = productsData ?? {};
	const { totalCount = 0 } = pageInfo ?? {};

	const products = edges.map((edge) => edge.node) as Product[];

	return {
		isLoading,
		products,
		totalCount,
	};
};
