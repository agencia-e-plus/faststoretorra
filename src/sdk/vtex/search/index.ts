import {
	ClientManyProductsQueryQuery,
	ClientManyProductsQueryQueryVariables,
	IStoreSelectedFacet,
} from '@faststore/core/@generated/graphql';

export type Product = ClientManyProductsQueryQuery['search']['products']['edges'][number]['node'];

export interface ClusterSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'cluster';
	clusterId: string;
}

export interface SkusSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'skus';
	skus: string[];
}

export interface ProductsSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'products';
	products: string[];
}

export interface AdvancedSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'advanced';
}

export type SearchProps = ClusterSearchProps | SkusSearchProps | ProductsSearchProps | AdvancedSearchProps;

export const mergeSelectedFacets = (
	...args: Array<IStoreSelectedFacet[] | IStoreSelectedFacet | undefined>
): IStoreSelectedFacet[] => {
	// Flatten the array of selected facets
	const allFacets = args.flatMap((item) => (!item ? [] : Array.isArray(item) ? item : [item]));

	// Reduce the array of selected facets to one with no duplicates by key
	return allFacets.reduce<IStoreSelectedFacet[]>((acc, curr) => {
		const foundIndex = acc.findIndex((item) => item.key === curr.key);

		if (foundIndex === -1) {
			return [...acc, curr];
		}
		acc[foundIndex] = curr;
		return acc;
	}, []);
};

export const mergeDefaultVariables = (
	variables: Partial<ClientManyProductsQueryQueryVariables>,
): ClientManyProductsQueryQueryVariables => {
	return {
		first: 10,
		sort: 'release_desc',
		term: '',
		sponsoredCount: 0,
		after: '',
		...variables,
		selectedFacets: mergeSelectedFacets(variables.selectedFacets),
	};
};

export const fromClusterProps = (props: ClusterSearchProps): ClientManyProductsQueryQueryVariables => {
	return mergeDefaultVariables({
		...props,
		selectedFacets: [{ key: 'productClusterIds', value: props.clusterId }],
	});
};

export const fromSkusProps = (props: SkusSearchProps): ClientManyProductsQueryQueryVariables => {
	return mergeDefaultVariables({
		...props,
		term: `sku:${props.skus.join(';')}`,
	});
};

export const fromProductsProps = (props: ProductsSearchProps): ClientManyProductsQueryQueryVariables => {
	return mergeDefaultVariables({
		...props,
		term: `product:${props.products.join(';')}`,
	});
};

export const fromAdvancedProps = (props: AdvancedSearchProps): ClientManyProductsQueryQueryVariables => {
	return mergeDefaultVariables(props);
};

export const parseSearchProps = (props?: SearchProps): ClientManyProductsQueryQueryVariables => {
	if (!props) return mergeDefaultVariables({});

	switch (props.type) {
		case 'cluster':
			return fromClusterProps(props);

		case 'skus':
			return fromSkusProps(props);

		case 'products':
			return fromProductsProps(props);

		case 'advanced':
			return fromAdvancedProps(props);

		default:
			throw new Error('Invalid search type');
	}
};

export const SearchPropsSchema: SchemaObject<SearchProps> = {
	anyOf: [
		{
			type: 'object',
			title: 'ID de coleção',
			properties: {
				type: { type: 'string', enum: ['cluster'], default: 'cluster' },
				clusterId: { type: 'string', title: 'Cluster ID' },
				first: { type: 'number', title: 'Quantidade de produtos', default: 10 },
				sort: {
					type: 'string',
					title: 'Ordenação dos produtos',
					enum: [
						'discount_desc',
						'name_asc',
						'name_desc',
						'orders_desc',
						'price_asc',
						'price_desc',
						'release_desc',
						'score_desc',
					],
					enumNames: [
						'Desconto (maior para menor)',
						'Nome (A-Z)',
						'Nome (Z-A)',
						'Pedidos (maior para menor)',
						'Preço (menor para maior)',
						'Preço (maior para menor)',
						'Data de lançamento (maior para menor)',
						'Score (maior para menor)',
					],
					default: 'release_desc',
				},
			},
		},
		{
			type: 'object',
			title: 'IDs de SKUs',
			properties: {
				type: { type: 'string', enum: ['skus'], default: 'skus' },
				skus: { type: 'array', items: { type: 'string' } },
			},
		},
		{
			type: 'object',
			title: 'IDs de produtos',
			properties: {
				type: { type: 'string', enum: ['products'], default: 'products' },
				products: { type: 'array', title: 'Lista de IDs de produtos', items: { type: 'string' } },
			},
		},
		{
			type: 'object',
			title: 'Busca avançada',
			properties: {
				type: { type: 'string', enum: ['advanced'], default: 'advanced' },
				term: { type: 'string', title: 'Termo de busca (opcional)' },
				selectedFacets: {
					type: 'array',
					title: 'Filtros de busca (opcional)',
					items: { type: 'object', properties: { key: { type: 'string' }, value: { type: 'string' } } },
				},
				first: { type: 'number', title: 'Quantidade de produtos', default: 10 },
				sort: {
					type: 'string',
					title: 'Ordenação dos produtos',
					enum: [
						'discount_desc',
						'name_asc',
						'name_desc',
						'orders_desc',
						'price_asc',
						'price_desc',
						'release_desc',
						'score_desc',
					],
					enumNames: [
						'Desconto (maior para menor)',
						'Nome (A-Z)',
						'Nome (Z-A)',
						'Pedidos (maior para menor)',
						'Preço (menor para maior)',
						'Preço (maior para menor)',
						'Data de lançamento (maior para menor)',
						'Score (maior para menor)',
					],
					default: 'release_desc',
				},
			},
		},
	],
};
