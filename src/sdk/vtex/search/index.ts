import { ClientManyProductsQueryQueryVariables, IStoreSelectedFacet } from '@faststore/core/api';
import { isAlgoliaConfigured, isAlgoliaEnvEnabled } from '../../algolia/config';

export interface ClusterSearchProps extends Partial<ClientManyProductsQueryQueryVariables> {
	type: 'cluster';
	clusterId: string;
	/** Nome da coleção (cluster). Usado no breadcrumb de LPs sintéticas `/[id]`. */
	clusterName?: string;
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
	/**
	 * Motor de busca (legado em searchProps). Preferir o campo `engine` da seção Search Result no CMS.
	 * `algolia` só funciona com NEXT_PUBLIC_ALGOLIA_* configurado.
	 */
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
			const { type: _, clusterId: __, clusterName: ___, ...overrides } = normalized;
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

export { fetchProductClusterName, readProductClusterName } from './fetchProductClusterName';

export type {
	IntelligentSearchBreadcrumb,
	IntelligentSearchFacet,
	IntelligentSearchFacetsResult,
	IntelligentSearchFacetValueBoolean,
	IntelligentSearchFacetValueRange,
} from './types';

/**
 * `IStoreSelectedFacet` exige `key` e `value` (String!). O CMS da Deco grava `{}` quando um
 * item de "Filtros base" é adicionado e deixado vazio — um único facet assim derruba a
 * query inteira com 500 e a vitrine fica sem produtos. Descartamos esses itens aqui.
 */
const isCompleteSelectedFacet = (facet: unknown): facet is IStoreSelectedFacet => {
	if (!facet || typeof facet !== 'object') return false;

	const { key, value } = facet as Partial<IStoreSelectedFacet>;

	return typeof key === 'string' && key.trim() !== '' && typeof value === 'string' && value.trim() !== '';
};

export const getFlattenSelectedFacets = (
	selectedFacets: IStoreSelectedFacet[] | IStoreSelectedFacet | undefined,
): IStoreSelectedFacet[] => {
	if (!selectedFacets) return [];

	const items: unknown[] = Array.isArray(selectedFacets) ? selectedFacets : [selectedFacets];

	return items.flatMap((item) => (Array.isArray(item) ? item : [item])).filter(isCompleteSelectedFacet);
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
	const { clusterId, clusterName: _, selectedFacets, ...rest } = props;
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
	/** Campo CMS da seção Search Result (tem prioridade sobre searchProps.engine em PLPs/LPs). */
	sectionEngine?: SearchEngine,
): SearchEngine => {
	if (!isAlgoliaConfigured() || !isAlgoliaEnvEnabled()) return 'vtex';

	// /s: VTEX IS como em lojastorra.com.br (total ~4595, release_desc, sorts completos).
	// Algolia na busca textual fica desligado até a produção Deco voltar a usá-lo.
	if (pageKind === 'search') return 'vtex';

	if (sectionEngine === 'algolia') return 'algolia';
	if (sectionEngine === 'vtex') return 'vtex';

	const normalized = normalizeSearchProps(searchProps);

	if (normalized.type === 'advanced' && normalized.engine === 'algolia') return 'algolia';
	if (normalized.type === 'advanced' && normalized.engine === 'vtex') return 'vtex';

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
