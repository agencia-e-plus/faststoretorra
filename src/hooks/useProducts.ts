import { useProductsQuery } from '@faststore/core';
import { ClientManyProductsQueryQuery } from '@faststore/core/@generated/graphql';
import { SearchProps, parseSearchProps } from '../sdk/vtex/search';

export const useProducts = (searchProps?: SearchProps) => {
	const mergedVariables = parseSearchProps(searchProps);

	const result = useProductsQuery(mergedVariables) as ClientManyProductsQueryQuery | undefined;

	if (!result) return { products: [] };
	const { products } = result.search ?? {};
	const { edges = [] } = products ?? {};
	return { products: edges.map((edge) => edge.node) };
};
