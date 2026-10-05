import { useEffect, useMemo, useRef, useState } from 'react';
import type { IntelligentSearch_FacetsFragment, IStoreSelectedFacet } from '@faststore/core/api';
import type { SearchState } from '@faststore/sdk';
import {
	buildAlgoliaInsights,
	isAlgoliaConfigured,
	isProductInStock,
	mapAlgoliaFacetsToStoreFacets,
	orderProductsByAlgoliaHits,
	pushAlgoliaHitsViewed,
	pushAlgoliaUserToken,
	getAlgoliaUserTokenFromDocument,
	searchAlgoliaListing,
	type AlgoliaInsights,
	type AlgoliaProductHit,
} from '../sdk/algolia';
import { useProducts } from './useProducts';
import type { Product } from '../sdk/vtex/product';

export type UseAlgoliaListingArgs = {
	enabled: boolean;
	term: string;
	selectedFacets: IStoreSelectedFacet[];
	sort: SearchState['sort'];
	page: number;
	hitsPerPage: number;
};

export type UseAlgoliaListingResult = {
	isLoading: boolean;
	products: Product[];
	totalCount: number;
	availableFacets: IntelligentSearch_FacetsFragment[];
	algoliaInsights: AlgoliaInsights | null;
};

export const useAlgoliaListing = ({
	enabled,
	term,
	selectedFacets,
	sort,
	page,
	hitsPerPage,
}: UseAlgoliaListingArgs): UseAlgoliaListingResult => {
	const [hits, setHits] = useState<AlgoliaProductHit[]>([]);
	const [rawFacets, setRawFacets] = useState<Record<string, Record<string, number>>>({});
	const [queryId, setQueryId] = useState('');
	const [indexName, setIndexName] = useState('');
	const [nbHits, setNbHits] = useState(0);
	const [algoliaLoading, setAlgoliaLoading] = useState(false);
	const requestIdRef = useRef(0);
	const tokenPushedRef = useRef(false);

	useEffect(() => {
		if (!enabled || tokenPushedRef.current) return;
		pushAlgoliaUserToken(getAlgoliaUserTokenFromDocument());
		tokenPushedRef.current = true;
	}, [enabled]);

	const facetsKey = useMemo(
		() =>
			JSON.stringify(
				selectedFacets
					.filter((facet) => facet?.key && facet?.value)
					.map((facet) => `${facet.key}:${facet.value}`)
					.sort(),
			),
		[selectedFacets],
	);

	useEffect(() => {
		if (!enabled || !isAlgoliaConfigured()) {
			setHits([]);
			setRawFacets({});
			setQueryId('');
			setNbHits(0);
			setAlgoliaLoading(false);
			return;
		}

		const requestId = ++requestIdRef.current;
		setAlgoliaLoading(true);

		searchAlgoliaListing({
			term,
			selectedFacets,
			sort,
			page,
			hitsPerPage,
			hideUnavailable: true,
		})
			.then((result) => {
				if (requestId !== requestIdRef.current) return;
				setHits(result?.hits ?? []);
				setRawFacets(result?.facets ?? {});
				setQueryId(result?.queryId ?? '');
				setIndexName(result?.indexName ?? '');
				setNbHits(result?.nbHits ?? 0);
			})
			.catch((error) => {
				console.error('[algolia] listing failed', error);
				if (requestId !== requestIdRef.current) return;
				setHits([]);
				setRawFacets({});
				setNbHits(0);
			})
			.finally(() => {
				if (requestId === requestIdRef.current) setAlgoliaLoading(false);
			});
		// facetsKey stabilizes selectedFacets reference changes from Search state.
		// eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: facetsKey encodes selectedFacets
	}, [enabled, term, facetsKey, sort, page, hitsPerPage]);

	const productGroupIds = useMemo(
		() => hits.map((hit) => hit.inProductGroupWithID).filter((id): id is string => Boolean(id)),
		[hits],
	);

	const { products: vtexProducts, isLoading: vtexLoading } = useProducts(
		{
			type: 'products',
			products: productGroupIds,
			first: Math.max(hitsPerPage, productGroupIds.length || hitsPerPage),
		},
		{ doNotRun: !enabled || productGroupIds.length === 0 },
	);

	const products = useMemo(() => {
		const ordered = orderProductsByAlgoliaHits(hits, vtexProducts, 'productGroup');
		return ordered.filter((product) => product.name && isProductInStock(product));
	}, [hits, vtexProducts]);

	const availableFacets = useMemo(
		() => mapAlgoliaFacetsToStoreFacets(rawFacets, selectedFacets),
		[rawFacets, selectedFacets],
	);

	const algoliaInsights = useMemo(
		() => buildAlgoliaInsights(hits, products, queryId, indexName, page, hitsPerPage),
		[hits, products, queryId, indexName, page, hitsPerPage],
	);

	useEffect(() => {
		if (enabled && algoliaInsights?.queryId) pushAlgoliaHitsViewed(algoliaInsights.queryId);
	}, [enabled, algoliaInsights?.queryId, page]);

	return {
		isLoading: algoliaLoading || (productGroupIds.length > 0 && vtexLoading),
		products,
		totalCount: nbHits,
		availableFacets,
		algoliaInsights,
	};
};
