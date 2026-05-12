import { useProductsQuery } from '@faststore/core';
import { ClientManyProductsQueryQuery } from '@faststore/core/@generated/graphql';
import { SearchProps, parseSearchProps } from '../sdk/vtex/search';
import { Product } from '../sdk/vtex/product';

export const useProducts = (searchProps?: SearchProps): { products: Product[] } => {
	const mergedVariables = parseSearchProps(searchProps);

	const result = useProductsQuery(mergedVariables) as ClientManyProductsQueryQuery | undefined;

	const { products } = result?.search ?? {};
	const { edges = [] } = products ?? {};
	return { products: edges.map((edge) => edge.node) };
};
