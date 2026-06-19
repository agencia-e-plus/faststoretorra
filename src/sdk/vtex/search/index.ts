import { ClientManyProductsQueryQueryVariables, IStoreSelectedFacet } from '@faststore/core/api';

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

/** Busca derivada da URL / contexto PLP (`usePLP` + `useSearch`). Aceita defaults opcionais (ex.: `sort`, `first`). */
export interface AutoSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'auto';
}

export type SearchProps = ClusterSearchProps | SkusSearchProps | ProductsSearchProps | AdvancedSearchProps;

export type SearchResultSearchProps = AutoSearchProps | SearchProps;

export const DEFAULT_PLP_SORT = 'release_desc' as const;

export const isAutoSearchProps = (
	searchProps?: SearchResultSearchProps,
): searchProps is AutoSearchProps | undefined => {
	return searchProps == null || searchProps.type === 'auto';
};

export const getAutoSearchDefaults = (
	searchProps?: SearchResultSearchProps,
): Partial<ClientManyProductsQueryQueryVariables> | undefined => {
	if (!searchProps || searchProps.type !== 'auto') return undefined;

	const { type: _, ...defaults } = searchProps;
	return defaults;
};

export const resolveSearchResultSearchProps = (searchProps?: SearchResultSearchProps): SearchProps | undefined => {
	if (isAutoSearchProps(searchProps)) return undefined;
	return searchProps;
};

export const getFlattenSelectedFacets = (
	selectedFacets: IStoreSelectedFacet[] | IStoreSelectedFacet | undefined,
): IStoreSelectedFacet[] => {
	if (!selectedFacets) return [];

	if (!Array.isArray(selectedFacets)) return [selectedFacets];

	return selectedFacets.flatMap((item) => (!item ? [] : Array.isArray(item) ? item : [item]));
};

export const mergeDefaultVariables = (
	variables: Partial<ClientManyProductsQueryQueryVariables>,
): ClientManyProductsQueryQueryVariables => {
	return {
		first: 24,
		sort: DEFAULT_PLP_SORT,
		term: '',
		sponsoredCount: 0,
		after: '0',
		...variables,
		selectedFacets: getFlattenSelectedFacets(variables.selectedFacets),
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

const searchSortPropertySchema = {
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
} as const;

const searchPageSizePropertySchema = {
	type: 'number',
	title: 'Quantidade de produtos',
} as const;

export const SearchPropsSchema: SchemaObject<SearchProps> = {
	anyOf: [
		{
			type: 'object',
			title: 'ID de coleção',
			properties: {
				type: { type: 'string', enum: ['cluster'], default: 'cluster' },
				clusterId: { type: 'string', title: 'Cluster ID' },
				first: { ...searchPageSizePropertySchema, default: 10 },
				sort: { ...searchSortPropertySchema, default: 'release_desc' },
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
				first: { ...searchPageSizePropertySchema, default: 10 },
				sort: { ...searchSortPropertySchema, default: 'release_desc' },
			},
		},
	],
};

export const SearchResultSearchPropsSchema: SchemaObject<SearchResultSearchProps> = {
	title: 'Parâmetros de busca',
	description:
		'Automático usa termo, filtros e paginação da URL (PLP). Nas demais opções, define produtos fixos para landing pages.',
	default: { type: 'auto' },
	anyOf: [
		{
			type: 'object',
			title: 'Automático (URL / PLP)',
			properties: {
				type: { type: 'string', enum: ['auto'], default: 'auto' },
				term: { type: 'string', title: 'Termo de busca padrão (opcional)' },
				selectedFacets: {
					type: 'array',
					title: 'Filtros base (opcional)',
					description: 'Filtros sempre aplicados; termo, filtros e paginação da URL são somados por cima.',
					items: { type: 'object', properties: { key: { type: 'string' }, value: { type: 'string' } } },
				},
				first: { ...searchPageSizePropertySchema, title: 'Produtos por página (padrão)', default: 24 },
				sort: { ...searchSortPropertySchema, title: 'Ordenação padrão', default: DEFAULT_PLP_SORT },
			},
		},
		...(SearchPropsSchema.anyOf ?? []),
	],
};
