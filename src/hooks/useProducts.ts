import { SearchProps, parseSearchProps } from '../sdk/vtex/search';
import { Product } from '../sdk/vtex/product';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import {
	ClientManyProductsQueryDocument,
	ClientManyProductsQueryWithSearchIdDocument,
	type ClientManyProductsQueryQuery,
	type ClientManyProductsQueryQueryVariables,
	type ClientManyProductsQueryWithSearchIdQuery,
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
	/** Identificador da busca no Intelligent Search (Activity Flow). Só vem com `withSearchId`. */
	searchId?: string;
};

const shouldSkipProductsQuery = (searchProps?: SearchProps, doNotRun?: boolean) => {
	if (doNotRun) return true;
	if (!searchProps) return false;

	if (searchProps.type === 'products' && (!searchProps.products || searchProps.products.length === 0)) {
		return true;
	}

	if (searchProps.type === 'skus' && (!searchProps.skus || searchProps.skus.length === 0)) {
		return true;
	}

	return false;
};

export const useProducts = (
	searchProps?: SearchProps,
	options?: { doNotRun?: boolean; withSearchId?: boolean },
): UseProductsResult => {
	const skip = shouldSkipProductsQuery(searchProps, options?.doNotRun);
	const mergedVariables = parseSearchProps(searchProps);
	const withSearchId = !!options?.withSearchId;

	const plainQuery = useProductsQuery(mergedVariables, {
		doNotRun: skip || withSearchId,
	});
	// Mesma consulta da galeria do core: devolve `search.searchId`, usado pelo Activity Flow
	// (data-af-*) para registrar impressões e cliques no painel de busca da VTEX.
	const searchIdQuery = useQuery<ClientManyProductsQueryWithSearchIdQuery, ClientManyProductsQueryQueryVariables>(
		ClientManyProductsQueryWithSearchIdDocument,
		mergedVariables,
		{ doNotRun: skip || !withSearchId },
	);
	const { data, isLoading, error } = withSearchId ? searchIdQuery : plainQuery;

	if (error) throw error;

	const { search } = (data ?? {}) as Partial<ClientManyProductsQueryWithSearchIdQuery>;
	const { products: productsData } = search ?? {};
	const { pageInfo, edges = [] } = productsData ?? {};
	const { totalCount = 0 } = pageInfo ?? {};

	const products = edges.map((edge) => edge.node) as Product[];

	return {
		isLoading: skip ? false : isLoading,
		products: skip ? [] : products,
		totalCount: skip ? 0 : totalCount,
		searchId: skip ? undefined : search?.searchId || undefined,
	};
};
