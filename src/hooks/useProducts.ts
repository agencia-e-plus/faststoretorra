import { useProductsQuery } from '@faststore/core';
import { SearchProps, parseSearchProps } from '../sdk/vtex/search';
import { Product } from '../sdk/vtex/product';

export const useProducts = (searchProps?: SearchProps): { products: Product[] } => {
	const mergedVariables = parseSearchProps(searchProps);

	const result = useProductsQuery(mergedVariables);

	const { products } = result?.search ?? {};
	const { edges = [] } = products ?? {};
	return { products: edges.map((edge: { node: Product }) => edge.node) };
};
