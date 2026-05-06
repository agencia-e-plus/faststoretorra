// import { useProductsQuery } from '@faststore/core';
// import { ClientManyProductsQueryQuery } from '@faststore/core/@generated/graphql';
// import { SearchProps, fromSearchProps } from '../sdk/vtex/search';

// export const useProducts = (variables: SearchProps) => {
// 	const mergedVariables = fromSearchProps(variables);
// 	const { search } = useProductsQuery(mergedVariables) as ClientManyProductsQueryQuery;
// 	const { products } = search ?? {};
// 	const { edges = [] } = products ?? {};
// 	return { products: edges.map((edge) => edge.node) };
// };
