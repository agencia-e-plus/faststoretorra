import { usePLP } from '@faststore/core';
import { useSearch, type SearchState } from '@faststore/sdk';
import { IStoreSelectedFacet, StoreBreadcrumbList } from '@faststore/core/api';
import {
	toggleFacet as coreToggleFacet,
	removeFacet as coreRemoveFacet,
	setFacet as coreSetFacet,
} from '@faststore/sdk';
import type { Filter_FacetsFragment } from '@faststore/core/api';
import { useProducts } from './useProducts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../sdk/vtex/product';
import {
	DEFAULT_PLP_SORT,
	getAutoSearchDefaults,
	getFlattenSelectedFacets,
	isAutoSearchProps,
	parseSearchProps,
	type SearchProps,
	type SearchResultSearchProps,
} from '../sdk/vtex/search';

// ClientProductGalleryQueryQuery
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
};

export const useAvailableFacets = () => {
	const { data } = usePLP();
	const { search } = data ?? {};
	const { facets } = search ?? {};
	const [availableFacets, setAvailableFacets] = useState<Facet[]>([]);

	useEffect(() => {
		if (facets === undefined) return;
		setAvailableFacets(facets);
	}, [facets]);

	return availableFacets;
};

type FetchedPages = Record<number, Product[]>;

const hasUrlSortParam = (): boolean => {
	if (typeof window === 'undefined') return false;

	return new URLSearchParams(window.location.search).has('sort');
};

const resolveAutoSort = (searchProps: SearchResultSearchProps | undefined, stateSort: SearchSort): SearchSort => {
	if (!isAutoSearchProps(searchProps) || hasUrlSortParam()) return stateSort;

	const autoDefaults = getAutoSearchDefaults(searchProps) ?? {};

	return (autoDefaults.sort ?? DEFAULT_PLP_SORT) as SearchSort;
};

const buildProductSearchProps = (
	searchProps: SearchResultSearchProps | undefined,
	state: ReturnType<typeof useSearch>['state'],
	itemsPerPage: number,
): SearchProps => {
	const { selectedFacets, page, sort, term } = state;
	const effectiveSort = resolveAutoSort(searchProps, sort);
	const after = String(page * itemsPerPage);

	if (isAutoSearchProps(searchProps)) {
		const autoDefaults = getAutoSearchDefaults(searchProps) ?? {};

		return {
			type: 'advanced',
			term: term ?? autoDefaults.term ?? '',
			selectedFacets: [
				...getFlattenSelectedFacets(autoDefaults.selectedFacets),
				...selectedFacets,
				...MANDATORY_SELECTED_FACETS,
			],
			sort: effectiveSort,
			first: itemsPerPage,
			after,
		};
	}

	if (searchProps.type === 'advanced') {
		const configuredQuery = parseSearchProps(searchProps);

		return {
			type: 'advanced',
			term: term ?? configuredQuery.term ?? '',
			selectedFacets: [...getFlattenSelectedFacets(configuredQuery.selectedFacets), ...selectedFacets],
			sort,
			first: itemsPerPage,
			after,
		};
	}

	return {
		...searchProps,
		sort,
		first: itemsPerPage,
		after,
	};
};

export const usePLPContext = (searchProps?: SearchResultSearchProps) => {
	const [fetchedPages, setFetchedPages] = useState<FetchedPages>({});
	const allProducts = useMemo(() => {
		return Object.keys(fetchedPages)
			.sort((a, b) => Number(a) - Number(b))
			.flatMap((pageKey) => fetchedPages[Number(pageKey)]);
	}, [fetchedPages]);

	const availableFacets = useAvailableFacets();
	const searchState = useSearch();
	const { state, setState, itemsPerPage, setItemsPerPage } = searchState;
	const { selectedFacets, page, sort, term } = state;
	const effectiveSort = resolveAutoSort(searchProps, sort);
	const totalCountRef = useRef(0);
	const autoDefaultsAppliedRef = useRef(false);

	useEffect(() => {
		if (autoDefaultsAppliedRef.current || !isAutoSearchProps(searchProps)) return;

		autoDefaultsAppliedRef.current = true;

		const autoDefaults = getAutoSearchDefaults(searchProps) ?? {};
		const hasUrlSort = hasUrlSortParam();

		if (autoDefaults.first) {
			setItemsPerPage(autoDefaults.first);
		}

		if (!hasUrlSort) {
			setState({ sort: (autoDefaults.sort ?? DEFAULT_PLP_SORT) as SearchSort, page: 0 });
		}
	}, [searchProps, setItemsPerPage, setState]);

	const queryKey = useMemo(
		() =>
			JSON.stringify({
				searchProps: searchProps ?? null,
				sort: effectiveSort,
				term: term ?? '',
				selectedFacets,
				itemsPerPage,
			}),
		[searchProps, effectiveSort, term, selectedFacets, itemsPerPage],
	);

	const lastQueryKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (lastQueryKeyRef.current !== null && lastQueryKeyRef.current !== queryKey) {
			setFetchedPages({});
			totalCountRef.current = 0;
		}

		lastQueryKeyRef.current = queryKey;
	}, [queryKey]);

	const productSearchProps = useMemo(
		() => buildProductSearchProps(searchProps, state, itemsPerPage),
		[searchProps, state, itemsPerPage],
	);

	const { isLoading, products, totalCount } = useProducts(productSearchProps);

	useEffect(() => {
		if (isLoading || !products.length) return;
		setFetchedPages((prev) => {
			if (prev[page]?.length) return prev;
			return { ...prev, [page]: products };
		});
	}, [products, page, isLoading]);

	useEffect(() => {
		if (totalCount > 0) {
			totalCountRef.current = totalCount;
		}
	}, [totalCount]);

	const stableTotalCount = totalCount > 0 ? totalCount : totalCountRef.current;
	const isInitialLoading = isLoading && allProducts.length === 0;
	const isLoadingMore = isLoading && allProducts.length > 0;

	// `unique` -> only one value can be selected at a time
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
		const facetsToKeep = selectedFacets.filter((facet) => {
			return facet.key.startsWith('category-');
		});
		setState({
			...state,
			selectedFacets: facetsToKeep,
			page: 0,
		});
	}, [setState, state]);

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
		products: allProducts,
		totalCount: stableTotalCount,
		sort: effectiveSort,
		setSort,
		toggleFacet,
		removeFacet,
		removeAllFacets,
		setRangeFacet,
		loadNextProducts,
		itemsPerPage,
	};
};
