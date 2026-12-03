import { isPLP, isSearchPage, usePage, usePLP } from '@faststore/core';
import { useSearch, type SearchState } from '@faststore/sdk';
import { IStoreSelectedFacet } from '@faststore/core/api';
import {
	toggleFacet as coreToggleFacet,
	removeFacet as coreRemoveFacet,
	setFacet as coreSetFacet,
} from '@faststore/sdk';
import type { IntelligentSearch_FacetsFragment } from '@faststore/core/api';
import { useFacets } from './useFacets';
import { useProducts } from './useProducts';
import { useAlgoliaListing } from './useAlgoliaListing';
import { useRouter } from 'next/router';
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
import { formatPriceFacetValue, priceFacetValuesMatch } from '../sdk/vtex/search/priceFacet';
import { normalizeSearchSort } from '../utils/normalizeSearchSort';
import { useApplySearchState } from '../sdk/search/applySearchState';
import { urlPageParamToSdkPage } from '../sdk/search/pageParam';
import { getPlpTotalPages } from '../sdk/search/plpPagination';
import { applySearchPageToLocation } from '../sdk/search/searchPageUrl';

export type Facet = IntelligentSearch_FacetsFragment;
export type SelectedFacet = IStoreSelectedFacet;

export type SearchSort = SearchState['sort'];

const DEFAULT_ITEMS_PER_PAGE = 24;
const MANDATORY_SELECTED_FACETS: SelectedFacet[] = [];

/** A listagem usa infinite scroll; ao mudar filtro o usuário pode estar no meio da página. */
function scrollPageToTop() {
	if (typeof window === 'undefined') return;
	const root = document.documentElement;
	const previous = root.style.scrollBehavior;
	// O CSS global usa scroll-behavior: smooth; `auto` herdaria a animação.
	root.style.scrollBehavior = 'auto';
	window.scrollTo(0, 0);
	root.style.scrollBehavior = previous;
}

export const DEFAULT_CONTEXT_DATA: ContextData = {
	isLoading: true,
	isLoadingMore: false,
	isLoadingPrevious: false,
	availableFacets: [],
	selectedFacets: [],
	pageFacets: [],
	products: [],
	productSearchIds: [],
	searchId: undefined,
	totalCount: 0,
	currentPage: 0,
	itemsPerPage: DEFAULT_ITEMS_PER_PAGE,
	sort: DEFAULT_PLP_SORT,
	setSort: () => {},
	toggleFacet: () => {},
	removeFacet: () => {},
	removeAllFacets: () => {},
	setRangeFacet: () => {},
	togglePriceRange: () => {},
	loadNextProducts: () => {},
	loadPreviousProducts: () => {},
	hasNextPage: false,
	hasPreviousPage: false,
	nextPage: 1,
	prevPage: 0,
	searchEngine: 'vtex',
	enableInfiniteScroll: true,
	algoliaInsights: null,
};

export type ContextData = {
	isLoading: boolean;
	isLoadingMore: boolean;
	isLoadingPrevious: boolean;
	availableFacets: Facet[];
	selectedFacets: SelectedFacet[];
	/** Facets da rota e do CMS. Não são filtro do usuário. */
	pageFacets: SelectedFacet[];
	products: Product[];
	/** searchId (Intelligent Search) da página de onde veio cada produto, alinhado a `products`. */
	productSearchIds: (string | undefined)[];
	/** searchId da primeira página carregada (impressões do grid no Activity Flow). */
	searchId?: string;
	totalCount: number;
	currentPage: number;
	itemsPerPage: number;
	sort: SearchSort;
	setSort: (sort: SearchSort) => void;
	toggleFacet: (facet: SelectedFacet, unique?: boolean) => void;
	removeFacet: (facet: SelectedFacet) => void;
	removeAllFacets: () => void;
	setRangeFacet: (facetKey: string, min: number, max: number) => void;
	/** Seleciona uma faixa original da VTEX. Clicar de novo na mesma faixa remove o filtro. */
	togglePriceRange: (facetKey: string, from: number, to: number) => void;
	loadNextProducts: () => void;
	loadPreviousProducts: () => void;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
	nextPage: number;
	prevPage: number;
	searchEngine: SearchEngine;
	enableInfiniteScroll: boolean;
	algoliaInsights: AlgoliaInsights | null;
};

type FetchedPages = Record<number, Product[]>;
type FetchedSearchIds = Record<number, string | undefined>;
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
	const { asPath } = useRouter();
	const pageContext = usePage();
	const pageKind = resolvePageKind(pageContext);
	const searchEngine = resolveSearchEngine(searchProps, pageKind, sectionEngine);
	const useAlgolia = searchEngine === 'algolia';

	const plpContext = usePLP();
	const [fetchedPages, setFetchedPages] = useState<FetchedPages>({});
	const [fetchedInsightHits, setFetchedInsightHits] = useState<FetchedInsightHits>({});
	const [fetchedSearchIds, setFetchedSearchIds] = useState<FetchedSearchIds>({});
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
	const applySearchState = useApplySearchState();
	const [fetchPage, setFetchPage] = useState<number | null>(null);
	const pageToFetch = fetchPage ?? page;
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

		// O template /s do core grava `sort=score_desc` via history.replaceState antes do
		// chunk da SearchResult carregar em produção. `window.location` já vem poluído;
		// `asPath` do Next não é atualizado por esse replace, então é a URL de entrada.
		const explicitSort = normalizeSearchSort(new URL(asPath, 'http://localhost').searchParams.get('sort'));
		if (pageKind === 'search' && !explicitSort) {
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
			});
		}
	}, [asPath, searchProps, plpContext, setItemsPerPage, setState, sort, itemsPerPage, pageKind]);

	const pageFromUrl = useMemo(() => {
		const url = new URL(asPath, 'http://localhost');
		return urlPageParamToSdkPage(url.searchParams.get('page'));
	}, [asPath]);

	useEffect(() => {
		if (page === pageFromUrl) return;
		setFetchPage(null);
		setState({ page: pageFromUrl });
	}, [page, pageFromUrl, setState]);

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
	const [isQueryPending, setIsQueryPending] = useState(false);

	useEffect(() => {
		if (lastQueryKeyRef.current !== null && lastQueryKeyRef.current !== queryKey) {
			setIsQueryPending(true);
			setFetchedPages({});
			setFetchedInsightHits({});
			setFetchedSearchIds({});
			setFetchPage(null);
		}

		lastQueryKeyRef.current = queryKey;
	}, [queryKey]);

	const productSearchProps = useMemo(
		() => buildProductSearchProps(searchProps, { ...state, page: pageToFetch }, itemsPerPage, resolvedConfig),
		[searchProps, state, pageToFetch, itemsPerPage, resolvedConfig],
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
		page: pageToFetch,
		hitsPerPage: itemsPerPage || DEFAULT_ITEMS_PER_PAGE,
	});

	const { facets: isFacets } = useFacets(facetsVariables, { doNotRun: useAlgolia });
	const {
		isLoading: isProductsLoading,
		products: isProducts,
		totalCount: isTotalCount,
		searchId: isSearchId,
	} = useProducts(productSearchProps, { doNotRun: useAlgolia, withSearchId: true });

	const isLoading = useAlgolia ? algoliaListing.isLoading : isProductsLoading;
	const pageProducts = useAlgolia ? algoliaListing.products : isProducts;
	const totalCount = useAlgolia ? algoliaListing.totalCount : isTotalCount;
	const availableFacets = useAlgolia ? algoliaListing.availableFacets : isFacets;
	const pageAlgoliaInsights = useAlgolia ? algoliaListing.algoliaInsights : null;

	useEffect(() => {
		if (isLoading) return;

		setFetchedPages((prev) => {
			const cacheEmpty = Object.keys(prev).length === 0;

			// Após trocar filtro/sort o cache foi limpo: grava a resposta atual (ou vazio).
			if (cacheEmpty || isQueryPending) {
				return pageProducts.length ? { [pageToFetch]: pageProducts } : {};
			}

			if (!pageProducts.length || prev[pageToFetch]?.length) return prev;

			const firstId = pageProducts[0]?.id;
			const alreadyStored = firstId ? Object.values(prev).some((products) => products[0]?.id === firstId) : false;
			if (alreadyStored) return prev;

			return { ...prev, [pageToFetch]: pageProducts };
		});

		if (isQueryPending) setIsQueryPending(false);
	}, [pageProducts, pageToFetch, isLoading, isQueryPending]);

	useEffect(() => {
		if (useAlgolia || isLoading || !isSearchId) return;
		setFetchedSearchIds((prev) => (prev[pageToFetch] === isSearchId ? prev : { ...prev, [pageToFetch]: isSearchId }));
	}, [useAlgolia, isLoading, isSearchId, pageToFetch]);

	useEffect(() => {
		if (!useAlgolia || isLoading || isQueryPending) return;
		const hits = pageAlgoliaInsights?.hits;
		if (!hits?.length) return;
		setFetchedInsightHits((prev) => {
			if (Object.keys(prev).length === 0) {
				return { [pageToFetch]: hits };
			}
			if (prev[pageToFetch]?.length) return prev;
			return { ...prev, [pageToFetch]: hits };
		});
	}, [useAlgolia, isLoading, isQueryPending, pageToFetch, pageAlgoliaInsights]);

	useEffect(() => {
		if (!isLoading && !isQueryPending) {
			totalCountRef.current = totalCount;
		}
	}, [totalCount, isLoading, isQueryPending]);

	const stableTotalCount =
		(isLoading || isQueryPending) && totalCount === 0 && totalCountRef.current > 0
			? totalCountRef.current
			: totalCount > 0 || !(isLoading || isQueryPending)
				? totalCount
				: totalCountRef.current;
	// A primeira página da PLP já vem em `data.pages[0]` (SSR). O cache local só é
	// preenchido num efeito, então sem este fallback o HTML inicial sai só com o esqueleto.
	const serverFirstPage = !useAlgolia ? plpContext.data?.pages?.[0]?.search?.products : undefined;
	const serverEdges = (serverFirstPage?.edges ?? []) as Array<{ node?: Product | null } | null>;
	const serverFirstPageProducts = serverEdges.flatMap((edge) => (edge?.node ? [edge.node] : []));
	const serverTotalCount = serverFirstPage?.pageInfo?.totalCount ?? 0;
	// O SSR entrega a página pedida pela URL (`?page=N`); antes da hidratação o estado ainda está em 0.
	// Página exibida: antes de qualquer busca no cliente, a página do SSR é a da URL (`?page=N`).
	// O estado do SearchProvider ainda está em 0 na primeira renderização e só sincroniza no efeito.
	const isUnsyncedInitialPage = page === 0 && fetchPage === null && Object.keys(fetchedPages).length === 0;
	const displayPage = isUnsyncedInitialPage ? pageFromUrl : pageToFetch;
	const showingServerFirstPage =
		displayPage === pageFromUrl &&
		!isQueryPending &&
		Object.keys(fetchedPages).length === 0 &&
		serverFirstPageProducts.length > 0;
	const displayedProducts = showingServerFirstPage ? serverFirstPageProducts : allProducts;
	const displayedTotalCount =
		stableTotalCount > 0 ? stableTotalCount : showingServerFirstPage ? serverTotalCount : stableTotalCount;
	const productSearchIds = useMemo(() => {
		if (useAlgolia) return [];
		if (showingServerFirstPage) return displayedProducts.map(() => fetchedSearchIds[0]);
		return Object.keys(fetchedPages)
			.sort((a, b) => Number(a) - Number(b))
			.flatMap((pageKey) => fetchedPages[Number(pageKey)].map(() => fetchedSearchIds[Number(pageKey)]));
	}, [useAlgolia, showingServerFirstPage, displayedProducts, fetchedPages, fetchedSearchIds]);
	const searchId = productSearchIds.find(Boolean);
	const loadedPageNumbers = useMemo(
		() =>
			Object.keys(fetchedPages)
				.map(Number)
				.sort((a, b) => a - b),
		[fetchedPages],
	);
	const minLoadedPage = loadedPageNumbers[0] ?? displayPage;
	const maxLoadedPage = loadedPageNumbers[loadedPageNumbers.length - 1] ?? displayPage;
	// No SSR o SearchProvider ainda pode estar com itemsPerPage 0 (efeito só no client).
	// NÃO usar resolvedConfig.itemsPerPage / CMS `first` (ex. 36 em Camisetas): isso gera
	// último link ?page=36 no HTML do servidor enquanto a vitrine é 24 (#31508 / SAIO).
	const pageSize = itemsPerPage > 0 ? itemsPerPage : DEFAULT_ITEMS_PER_PAGE;
	const totalPages = getPlpTotalPages(displayedTotalCount, pageSize);
	const hasPreviousPage = displayedProducts.length > 0 && minLoadedPage > 0;
	const hasNextPage = displayedProducts.length > 0 && totalPages > 0 && maxLoadedPage < totalPages - 1;
	const nextPage = maxLoadedPage + 1;
	const prevPage = minLoadedPage - 1;
	const isInitialLoading = (isLoading || isQueryPending) && displayedProducts.length === 0;
	const isLoadingMore = isLoading && displayedProducts.length > 0 && pageToFetch > maxLoadedPage;
	const isLoadingPrevious = isLoading && displayedProducts.length > 0 && pageToFetch < minLoadedPage;
	const isPaging = isLoadingMore || isLoadingPrevious;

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
			setFetchPage(null);
			scrollPageToTop();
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
			setFetchPage(null);
			scrollPageToTop();
			setState({
				...state,
				selectedFacets: newSelectedFacets,
				page: 0,
			});
		},
		[setState, selectedFacets, state],
	);

	const removeAllFacets = useCallback(() => {
		setFetchPage(null);
		scrollPageToTop();
		setState({
			...state,
			selectedFacets: defaultSelectedFacets,
			page: 0,
		});
	}, [defaultSelectedFacets, setState, state]);

	const setRangeFacet = useCallback(
		(facetKey: string, min: number, max: number) => {
			setFetchPage(null);
			scrollPageToTop();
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

	const togglePriceRange = useCallback(
		(facetKey: string, from: number, to: number) => {
			const existing = selectedFacets.find(
				(facet) => facet.key === facetKey && priceFacetValuesMatch(facet.value, from, to),
			);

			setFetchPage(null);
			scrollPageToTop();
			setState({
				...state,
				selectedFacets: existing
					? coreRemoveFacet(selectedFacets, existing)
					: coreSetFacet(selectedFacets, { key: facetKey, value: formatPriceFacetValue(from, to) }, true),
				page: 0,
			});
		},
		[setState, state, selectedFacets],
	);

	const seedServerPageIntoCache = useCallback(() => {
		setFetchedPages((prev) => {
			if (Object.keys(prev).length > 0) return prev;
			if (!serverFirstPageProducts.length) return prev;
			// Mantém a página do SSR no cache para o "Ver mais" anexar a seguinte
			// em vez de trocar o grid e/ou repetir produto na virada (#31508).
			return { [pageFromUrl]: serverFirstPageProducts };
		});
	}, [pageFromUrl, serverFirstPageProducts]);

	const loadNextProducts = useCallback(() => {
		if (isPaging || !hasNextPage) return;
		seedServerPageIntoCache();
		setFetchPage(nextPage);
		applySearchPageToLocation(nextPage, applySearchState);
	}, [applySearchState, hasNextPage, isPaging, nextPage, seedServerPageIntoCache]);

	const loadPreviousProducts = useCallback(() => {
		if (isPaging || !hasPreviousPage || prevPage < 0) return;
		seedServerPageIntoCache();
		setFetchPage(prevPage);
		applySearchPageToLocation(prevPage, applySearchState);
	}, [applySearchState, hasPreviousPage, isPaging, prevPage, seedServerPageIntoCache]);

	const setSort = useCallback(
		(next: SearchSort) => {
			setFetchPage(null);
			setState({ ...state, sort: next, page: 0 });
		},
		[setState, state],
	);

	return {
		isLoading: isInitialLoading,
		isLoadingMore,
		isLoadingPrevious,
		availableFacets,
		selectedFacets,
		pageFacets: defaultSelectedFacets,
		currentPage: displayPage,
		products: displayedProducts,
		productSearchIds,
		searchId,
		totalCount: displayedTotalCount,
		sort: resolvedConfig.sort,
		setSort,
		toggleFacet,
		removeFacet,
		removeAllFacets,
		setRangeFacet,
		togglePriceRange,
		loadNextProducts,
		loadPreviousProducts,
		hasNextPage,
		hasPreviousPage,
		nextPage,
		prevPage,
		itemsPerPage: pageSize,
		searchEngine,
		enableInfiniteScroll: true,
		algoliaInsights,
	};
};
