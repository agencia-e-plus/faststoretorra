import { ClientManyProductsQueryQueryVariables, IStoreSelectedFacet } from '@faststore/core/api';
import { isAlgoliaConfigured, isAlgoliaEnvEnabled } from '../../algolia/config';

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

export type SearchEngine = 'vtex' | 'algolia';

export interface AdvancedSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'advanced';
	/** Motor de busca. `algolia` só para página `/s` (autocomplete + search). PLP categoria permanece `vtex`. */
	engine?: SearchEngine;
}

/** Overrides do CMS (term, sort, facets, paginação) extraídos de qualquer `SearchProps`. */
export type SearchResultConfig = Partial<
	Pick<ClientManyProductsQueryQueryVariables, 'term' | 'selectedFacets' | 'first' | 'sort'>
>;

export type SearchProps = ClusterSearchProps | SkusSearchProps | ProductsSearchProps | AdvancedSearchProps;

export type SearchResultSearchProps = SearchProps;

const VALID_SEARCH_TYPES = new Set<SearchProps['type']>(['cluster', 'skus', 'products', 'advanced']);

/** Normaliza entradas legadas/incompletas do CMS (`type: 'auto'`, ausência de `type`, etc.). */
export const normalizeSearchProps = (searchProps?: SearchResultSearchProps): SearchProps => {
	if (!searchProps) return { type: 'advanced' };

	const { type, ...rest } = searchProps as SearchProps & { type?: string };

	if (type && VALID_SEARCH_TYPES.has(type as SearchProps['type'])) {
		return { ...rest, type } as SearchProps;
	}

	return { ...rest, type: 'advanced' };
};

export const DEFAULT_PLP_SORT = 'release_desc' as const;

export const getCmsSearchOverrides = (searchProps?: SearchProps): SearchResultConfig => {
	const normalized = normalizeSearchProps(searchProps);

	switch (normalized.type) {
		case 'cluster': {
			const { type: _, clusterId: __, ...overrides } = normalized;
			return overrides;
		}
		case 'skus': {
			const { type: _, skus: __, ...overrides } = normalized;
			return overrides;
		}
		case 'products': {
			const { type: _, products: __, ...overrides } = normalized;
			return overrides;
		}
		case 'advanced': {
			const { type: _, engine: __, ...overrides } = normalized;
			return overrides;
		}
	}
};

/** @deprecated Use `getCmsSearchOverrides` */
export const getAutoSearchDefaults = getCmsSearchOverrides;

export {
	getAutoSearchInitialState,
	getDefaultSelectedFacets,
	getVtexSearchDefaults,
	hasUrlSortParam,
	mergeSelectedFacetsByKeyPriority,
	resolveAutoSearchConfig,
	type ResolvedAutoSearchConfig,
	type VtexSearchDefaults,
} from './resolveAutoSearchConfig';

export {
	fetchIntelligentSearchFacets,
	filterIntelligentSearchFacets,
	toIntelligentSearchFacetsRequest,
	type FetchIntelligentSearchFacetsArgs,
	type IntelligentSearchFacetsSearchArgs,
} from './fetchIntelligentSearchFacets';

export type {
	IntelligentSearchFacet,
	IntelligentSearchFacetsResult,
	IntelligentSearchFacetValueBoolean,
	IntelligentSearchFacetValueRange,
} from './types';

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
	const { clusterId, selectedFacets, ...rest } = props;
	const interactiveFacets = getFlattenSelectedFacets(selectedFacets).filter(
		(facet) => facet.key !== 'productClusterIds',
	);

	return mergeDefaultVariables({
		...rest,
		selectedFacets: [{ key: 'productClusterIds', value: clusterId }, ...interactiveFacets],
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
	const { engine: _, ...rest } = props;
	return mergeDefaultVariables(rest);
};

export const resolveSearchEngine = (
	searchProps: SearchProps | undefined,
	pageKind: 'search' | 'plp' | 'other' = 'other',
): SearchEngine => {
	if (!isAlgoliaConfigured() || !isAlgoliaEnvEnabled()) return 'vtex';

	const normalized = normalizeSearchProps(searchProps);

	if (normalized.type === 'advanced' && normalized.engine === 'algolia') return 'algolia';
	if (normalized.type === 'advanced' && normalized.engine === 'vtex') return 'vtex';

	// Default: Algolia only on the textual search page when env is on.
	if (pageKind === 'search') return 'algolia';

	return 'vtex';
};

export const parseSearchProps = (props?: SearchProps): ClientManyProductsQueryQueryVariables => {
	const normalized = normalizeSearchProps(props);

	switch (normalized.type) {
		case 'cluster':
			return fromClusterProps(normalized);

		case 'skus':
			return fromSkusProps(normalized);

		case 'products':
			return fromProductsProps(normalized);

		case 'advanced':
			return fromAdvancedProps(normalized);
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
			title: 'Busca avançada',
			description:
				'Padrão. Usa a PLP/VTEX da URL; filtros do CMS complementam chaves não definidas pelo contexto.',
			properties: {
				type: { type: 'string', enum: ['advanced'], default: 'advanced' },
				engine: {
					type: 'string',
					title: 'Motor de busca',
					description:
						'algolia = busca textual (/s). vtex = Intelligent Search (padrão em PLP de categoria).',
					enum: ['vtex', 'algolia'],
					enumNames: ['VTEX Intelligent Search', 'Algolia'],
					default: 'vtex',
				},
				term: { type: 'string', title: 'Termo de busca (opcional)' },
				selectedFacets: {
					type: 'array',
					title: 'Filtros base (opcional)',
					description:
						'Filtros base do CMS; chaves já definidas pela URL/PLP têm prioridade. Filtros adicionais da URL são somados por cima.',
					items: {
						type: 'object',
						title: 'Facet',
						properties: {
							key: {
								type: 'string',
								title: 'Chave do facet',
							},
							value: {
								type: 'string',
								title: 'Valor do facet',
							},
						},
					},
				},
				first: { ...searchPageSizePropertySchema, title: 'Produtos por página', default: 24 },
				sort: { ...searchSortPropertySchema, title: 'Ordenação padrão', default: DEFAULT_PLP_SORT },
			},
		},
		{
			type: 'object',
			title: 'ID de coleção',
			description: 'Catálogo fixo por cluster. Sort e paginação do CMS têm prioridade sobre a VTEX.',
			properties: {
				type: { type: 'string', enum: ['cluster'], default: 'cluster' },
				clusterId: { type: 'string', title: 'Cluster ID' },
				first: { ...searchPageSizePropertySchema, default: 24 },
				sort: { ...searchSortPropertySchema, default: DEFAULT_PLP_SORT },
			},
		},
		{
			type: 'object',
			title: 'IDs de SKUs',
			description: 'Catálogo fixo por SKU. Sort e paginação do CMS têm prioridade sobre a VTEX.',
			properties: {
				type: { type: 'string', enum: ['skus'], default: 'skus' },
				skus: { type: 'array', items: { type: 'string' } },
				first: { ...searchPageSizePropertySchema, default: 24 },
				sort: { ...searchSortPropertySchema, default: DEFAULT_PLP_SORT },
			},
		},
		{
			type: 'object',
			title: 'IDs de produtos',
			description: 'Catálogo fixo por produto. Sort e paginação do CMS têm prioridade sobre a VTEX.',
			properties: {
				type: { type: 'string', enum: ['products'], default: 'products' },
				products: { type: 'array', title: 'Lista de IDs de produtos', items: { type: 'string' } },
				first: { ...searchPageSizePropertySchema, default: 24 },
				sort: { ...searchSortPropertySchema, default: DEFAULT_PLP_SORT },
			},
		},
	],
};

export const SearchResultSearchPropsSchema = {
	...SearchPropsSchema,
	title: 'Parâmetros de busca',
	description:
		'Busca avançada (padrão) usa a PLP/VTEX da URL; filtros do CMS complementam o contexto. Demais opções definem catálogo fixo para landing pages.',
	default: { type: 'advanced' },
} as SchemaObject<SearchResultSearchProps>;
