import { isPLP, isSearchPage, usePage, usePLP } from '@faststore/core';
import { useSearch, type SearchState } from '@faststore/sdk';
import { IStoreSelectedFacet } from '@faststore/core/api';
import {
	toggleFacet as coreToggleFacet,
	removeFacet as coreRemoveFacet,
	setFacet as coreSetFacet,
} from '@faststore/sdk';
import type { Filter_FacetsFragment } from '@faststore/core/api';
import { useFacets } from './useFacets';
import { useProducts } from './useProducts';
import { useAlgoliaListing } from './useAlgoliaListing';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../sdk/vtex/product';
import {
	DEFAULT_PLP_SORT,
	getAutoSearchInitialState,
	getDefaultSelectedFacets,
	getFlattenSelectedFacets,
	mergeSelectedFacetsByKeyPriority,
	normalizeSearchProps,
	parseSearchProps,
	resolveAutoSearchConfig,
	resolveSearchEngine,
	type SearchEngine,
	type SearchProps,
	type SearchResultSearchProps,
} from '../sdk/vtex/search';
import type { AlgoliaInsights } from '../sdk/algolia';
import { landingSearchHadSort } from '../sdk/search/captureLandingSearchParams';

export type Facet = Filter_FacetsFragment;
export type SelectedFacet = IStoreSelectedFacet;

export type SearchSort = SearchState['sort'];

const DEFAULT_ITEMS_PER_PAGE = 24;
const MANDATORY_SELECTED_FACETS: SelectedFacet[] = [];

export const DEFAULT_CONTEXT_DATA: ContextData = {
	isLoading: true,
	isLoadingMore: false,
	availableFacets: [],
	selectedFacets: [],
	products: [],
	totalCount: 0,
	currentPage: 0,
	itemsPerPage: DEFAULT_ITEMS_PER_PAGE,
	sort: DEFAULT_PLP_SORT,
	setSort: () => {},
	toggleFacet: () => {},
	removeFacet: () => {},
	removeAllFacets: () => {},
	setRangeFacet: () => {},
	loadNextProducts: () => {},
	searchEngine: 'vtex',
	enableInfiniteScroll: true,
	algoliaInsights: null,
};

export type ContextData = {
	isLoading: boolean;
	isLoadingMore: boolean;
	availableFacets: Facet[];
	selectedFacets: SelectedFacet[];
	products: Product[];
	totalCount: number;
	currentPage: number;
	itemsPerPage: number;
	sort: SearchSort;
	setSort: (sort: SearchSort) => void;
	toggleFacet: (facet: SelectedFacet, unique?: boolean) => void;
	removeFacet: (facet: SelectedFacet) => void;
	removeAllFacets: () => void;
	setRangeFacet: (facetKey: string, min: number, max: number) => void;
	loadNextProducts: () => void;
	searchEngine: SearchEngine;
	enableInfiniteScroll: boolean;
	algoliaInsights: AlgoliaInsights | null;
};

type FetchedPages = Record<number, Product[]>;
type FetchedInsightHits = Record<number, NonNullable<AlgoliaInsights['hits']>>;

const buildProductSearchProps = (
	searchProps: SearchResultSearchProps | undefined,
	state: ReturnType<typeof useSearch>['state'],
	itemsPerPage: number,
	resolvedConfig: ReturnType<typeof resolveAutoSearchConfig>,
): SearchProps => {
	const props = normalizeSearchProps(searchProps);
	const { page } = state;
	const after = String(page * itemsPerPage);
	const first = itemsPerPage || resolvedConfig.itemsPerPage || DEFAULT_ITEMS_PER_PAGE;
	const selectedFacets = [...getFlattenSelectedFacets(resolvedConfig.selectedFacets), ...MANDATORY_SELECTED_FACETS];

	if (props.type === 'advanced') {
		return {
			type: 'advanced',
			engine: props.engine,
			term: resolvedConfig.term,
			selectedFacets,
			sort: resolvedConfig.sort,
			first,
			after,
		};
	}

	return {
		...props,
		selectedFacets,
		sort: resolvedConfig.sort,
		first,
		after,
	};
};

const resolvePageKind = (pageContext: ReturnType<typeof usePage>): 'search' | 'plp' | 'other' => {
	if (isSearchPage(pageContext)) return 'search';
	if (isPLP(pageContext)) return 'plp';
	return 'other';
};

export const usePLPContext = (searchProps?: SearchResultSearchProps, sectionEngine?: SearchEngine) => {
	const pageContext = usePage();
	const pageKind = resolvePageKind(pageContext);
	const searchEngine = resolveSearchEngine(searchProps, pageKind, sectionEngine);
	const useAlgolia = searchEngine === 'algolia';

	const plpContext = usePLP();
	const [fetchedPages, setFetchedPages] = useState<FetchedPages>({});
	const [fetchedInsightHits, setFetchedInsightHits] = useState<FetchedInsightHits>({});
	const allProducts = useMemo(() => {
		return Object.keys(fetchedPages)
			.sort((a, b) => Number(a) - Number(b))
			.flatMap((pageKey) => fetchedPages[Number(pageKey)]);
	}, [fetchedPages]);
	const allInsightHits = useMemo(() => {
		return Object.keys(fetchedInsightHits)
			.sort((a, b) => Number(a) - Number(b))
			.flatMap((pageKey) => fetchedInsightHits[Number(pageKey)]);
	}, [fetchedInsightHits]);

	const searchState = useSearch();
	const { state, setState, itemsPerPage, setItemsPerPage } = searchState;
	const { selectedFacets, page, sort, term } = state;
	const resolvedConfig = useMemo(
		() =>
			resolveAutoSearchConfig({
				searchProps: normalizeSearchProps(searchProps),
				plpContext,
				state,
				itemsPerPage,
			}),
		[searchProps, plpContext, state, itemsPerPage],
	);
	const totalCountRef = useRef(0);
	const defaultsAppliedRef = useRef(false);

	const defaultSelectedFacets = useMemo(
		() => getDefaultSelectedFacets(normalizeSearchProps(searchProps), plpContext),
		[searchProps, plpContext],
	);

	useEffect(() => {
		if (defaultsAppliedRef.current) return;

		defaultsAppliedRef.current = true;

		const initialState = getAutoSearchInitialState(
			normalizeSearchProps(searchProps),
			plpContext,
			sort,
			itemsPerPage,
		);

		// Template Search do FastStore materializa score_desc; Deco/PLP usam release_desc.
		// Só força o default da loja quando a URL de entrada não trazia sort explícito.
		if (pageKind === 'search' && !landingSearchHadSort()) {
			initialState.sort = DEFAULT_PLP_SORT;
		}

		if (initialState.itemsPerPage) {
			setItemsPerPage(initialState.itemsPerPage);
		}

		if (initialState.sort || initialState.selectedFacets) {
			setState({
				...(initialState.sort ? { sort: initialState.sort } : {}),
				...(initialState.selectedFacets
					? {
							selectedFacets: mergeSelectedFacetsByKeyPriority(
								selectedFacets,
								initialState.selectedFacets,
							),
						}
					: {}),
				page: 0,
			});
		}
	}, [searchProps, plpContext, setItemsPerPage, setState, sort, itemsPerPage, pageKind]);

	const queryKey = useMemo(
		() =>
			JSON.stringify({
				searchProps: normalizeSearchProps(searchProps),
				hasVtexDefaults: resolvedConfig.hasVtexDefaults,
				sort: resolvedConfig.sort,
				term: term ?? '',
				selectedFacets,
				itemsPerPage,
				searchEngine,
				useAlgolia,
			}),
		[
			searchProps,
			resolvedConfig.hasVtexDefaults,
			resolvedConfig.sort,
			term,
			selectedFacets,
			itemsPerPage,
			searchEngine,
			useAlgolia,
		],
	);

	const lastQueryKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (lastQueryKeyRef.current !== null && lastQueryKeyRef.current !== queryKey) {
			setFetchedPages({});
			setFetchedInsightHits({});
			totalCountRef.current = 0;
		}

		lastQueryKeyRef.current = queryKey;
	}, [queryKey]);

	const productSearchProps = useMemo(
		() => buildProductSearchProps(searchProps, state, itemsPerPage, resolvedConfig),
		[searchProps, state, itemsPerPage, resolvedConfig],
	);

	const facetsVariables = useMemo(() => {
		const merged = parseSearchProps(
			buildProductSearchProps(
				searchProps,
				{ page: 0 } as ReturnType<typeof useSearch>['state'],
				itemsPerPage,
				resolvedConfig,
			),
		);

		return {
			term: merged.term,
			selectedFacets: merged.selectedFacets,
			sort: merged.sort,
			first: merged.first,
			after: '0',
		};
	}, [searchProps, itemsPerPage, resolvedConfig]);

	const algoliaListing = useAlgoliaListing({
		enabled: useAlgolia,
		term: resolvedConfig.term ?? term ?? '',
		selectedFacets: getFlattenSelectedFacets(resolvedConfig.selectedFacets),
		sort: resolvedConfig.sort,
		page,
		hitsPerPage: itemsPerPage || DEFAULT_ITEMS_PER_PAGE,
	});

	const { facets: isFacets } = useFacets(facetsVariables, { doNotRun: useAlgolia });
	const {
		isLoading: isProductsLoading,
		products: isProducts,
		totalCount: isTotalCount,
	} = useProducts(productSearchProps, { doNotRun: useAlgolia });

	const isLoading = useAlgolia ? algoliaListing.isLoading : isProductsLoading;
	const pageProducts = useAlgolia ? algoliaListing.products : isProducts;
	const totalCount = useAlgolia ? algoliaListing.totalCount : isTotalCount;
	const availableFacets = useAlgolia ? algoliaListing.availableFacets : isFacets;
	const pageAlgoliaInsights = useAlgolia ? algoliaListing.algoliaInsights : null;

	useEffect(() => {
		if (isLoading || !pageProducts.length) return;
		setFetchedPages((prev) => {
			if (prev[page]?.length) return prev;
			return { ...prev, [page]: pageProducts };
		});
	}, [pageProducts, page, isLoading]);

	useEffect(() => {
		if (!useAlgolia || isLoading) return;
		const hits = pageAlgoliaInsights?.hits;
		if (!hits?.length) return;
		setFetchedInsightHits((prev) => {
			if (prev[page]?.length) return prev;
			return { ...prev, [page]: hits };
		});
	}, [useAlgolia, isLoading, page, pageAlgoliaInsights]);

	useEffect(() => {
		if (totalCount > 0) {
			totalCountRef.current = totalCount;
		}
	}, [totalCount]);

	const stableTotalCount = totalCount > 0 ? totalCount : totalCountRef.current;
	const displayedProducts = allProducts;
	const isInitialLoading = isLoading && displayedProducts.length === 0;
	const isLoadingMore = isLoading && allProducts.length > 0;

	const algoliaInsights = useMemo((): AlgoliaInsights | null => {
		if (!useAlgolia) return null;
		if (!allInsightHits.length) return pageAlgoliaInsights;
		return {
			indexName: pageAlgoliaInsights?.indexName ?? '',
			queryId: pageAlgoliaInsights?.queryId ?? '',
			hits: allInsightHits,
		};
	}, [useAlgolia, allInsightHits, pageAlgoliaInsights]);

	const toggleFacet = useCallback(
		(facet: SelectedFacet, unique = false) => {
			const newSelectedFacets = coreToggleFacet(selectedFacets, facet, unique);
			setState({
				...state,
				selectedFacets: newSelectedFacets,
				page: 0,
			});
		},
		[setState, selectedFacets, state],
	);

	const removeFacet = useCallback(
		(facet: SelectedFacet) => {
			const newSelectedFacets = coreRemoveFacet(selectedFacets, facet);
			setState({
				...state,
				selectedFacets: newSelectedFacets,
				page: 0,
			});
		},
		[setState, selectedFacets, state],
	);

	const removeAllFacets = useCallback(() => {
		setState({
			...state,
			selectedFacets: defaultSelectedFacets,
			page: 0,
		});
	}, [defaultSelectedFacets, setState, state]);

	const setRangeFacet = useCallback(
		(facetKey: string, min: number, max: number) => {
			setState({
				...state,
				selectedFacets: coreSetFacet(
					selectedFacets,
					{ key: facetKey, value: `${min.toFixed(2)}-to-${max.toFixed(2)}` },
					true,
				),
				page: 0,
			});
		},
		[setState, state, selectedFacets],
	);

	const loadNextProducts = useCallback(() => {
		setState({ ...state, page: page + 1 });
	}, [setState, state, page]);

	const setSort = useCallback(
		(next: SearchSort) => {
			setState({ ...state, sort: next, page: 0 });
		},
		[setState, state],
	);

	return {
		isLoading: isInitialLoading,
		isLoadingMore,
		availableFacets,
		selectedFacets,
		currentPage: page,
		products: displayedProducts,
		totalCount: stableTotalCount,
		sort: resolvedConfig.sort,
		setSort,
		toggleFacet,
		removeFacet,
		removeAllFacets,
		setRangeFacet,
		loadNextProducts,
		itemsPerPage,
		searchEngine,
		enableInfiniteScroll: true,
		algoliaInsights,
	};
};
