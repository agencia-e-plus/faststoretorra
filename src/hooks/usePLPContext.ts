import { usePLP } from '@faststore/core';
import { useSearch, type SearchState } from '@faststore/sdk';
import { IStoreSelectedFacet, StoreBreadcrumbList } from '@faststore/core/@generated/graphql';
import {
	toggleFacet as coreToggleFacet,
	removeFacet as coreRemoveFacet,
	setFacet as coreSetFacet,
} from '@faststore/sdk';
import type { Filter_FacetsFragment } from '@faststore/core/@generated/graphql';
import { useProducts } from './useProducts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Product } from '../sdk/vtex/product';

// ClientProductGalleryQueryQuery
export type Facet = Filter_FacetsFragment;
export type SelectedFacet = IStoreSelectedFacet;

export type SearchSort = SearchState['sort'];

const DEFAULT_ITEMS_PER_PAGE = 24;
const MANDATORY_SELECTED_FACETS: SelectedFacet[] = [];

export const DEFAULT_CONTEXT_DATA: ContextData = {
	isLoading: true,
	availableFacets: [],
	selectedFacets: [],
	products: [],
	totalCount: 0,
	currentPage: 0,
	itemsPerPage: DEFAULT_ITEMS_PER_PAGE,
	sort: 'score_desc',
	breadcrumbList: { itemListElement: [], numberOfItems: 0 },
	setSort: () => {},
	toggleFacet: () => {},
	removeFacet: () => {},
	removeAllFacets: () => {},
	setRangeFacet: () => {},
	loadNextProducts: () => {},
};

export type ContextData = {
	isLoading: boolean;
	availableFacets: Facet[];
	selectedFacets: SelectedFacet[];
	products: Product[];
	totalCount: number;
	currentPage: number;
	itemsPerPage: number;
	sort: SearchSort;
	breadcrumbList?: StoreBreadcrumbList;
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

export const useBreadcrumb = () => {
	const { data } = usePLP();
	const { collection } = data ?? {};
	const { breadcrumbList } = collection ?? {};

	return breadcrumbList as StoreBreadcrumbList;
};

type FetchedPages = Record<number, Product[]>;

export const usePLPContext = () => {
	const breadcrumbList = useBreadcrumb();
	const [fetchedPages, setFetchedPages] = useState<FetchedPages>({});
	const allProducts = useMemo(() => {
		return Object.values(fetchedPages).flat();
	}, [fetchedPages]);

	const availableFacets = useAvailableFacets();
	const searchState = useSearch();
	const { state, setState, itemsPerPage } = searchState;
	const { selectedFacets, page, sort, term } = state;

	const { isLoading, products, totalCount } = useProducts({
		type: 'advanced',
		selectedFacets: [...selectedFacets, ...MANDATORY_SELECTED_FACETS],
		first: itemsPerPage,
		after: String(page * itemsPerPage),
		sort,
		term: term ?? '',
	});

	useEffect(() => {
		if (fetchedPages[page] && fetchedPages[page].length > 0) return;
		setFetchedPages((prev) => ({ ...prev, [page]: products }));
	}, [products, page, setFetchedPages, fetchedPages]);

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
		isLoading,
		availableFacets,
		selectedFacets,
		currentPage: page,
		products: allProducts,
		totalCount,
		sort,
		breadcrumbList,
		setSort,
		toggleFacet,
		removeFacet,
		removeAllFacets,
		setRangeFacet,
		loadNextProducts,
		itemsPerPage,
	};
};
