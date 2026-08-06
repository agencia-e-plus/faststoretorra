import { useEffect, useMemo, useRef, useState } from 'react';
import {
	buildAlgoliaInsights,
	isAlgoliaConfigured,
	isProductInStock,
	orderProductsByAlgoliaHits,
	pushAlgoliaHitsViewed,
	pushAlgoliaUserToken,
	searchAlgoliaSuggestions,
	getAlgoliaUserTokenFromDocument,
	type AlgoliaInsights,
	type AlgoliaProductHit,
	type AlgoliaSuggestionTerm,
} from '../sdk/algolia';
import { useProducts } from './useProducts';
import type { SuggestionProduct, SuggestionTerm } from './useSuggestions';

const SUGGESTION_COUNT = 4;

export type UseAlgoliaSuggestionsResult = {
	error: Error | null;
	products: SuggestionProduct[];
	terms: SuggestionTerm[];
	loading: boolean;
	algoliaInsights: AlgoliaInsights | null;
	algoliaIndex?: string;
};

export const useAlgoliaSuggestions = (searchTerm: string): UseAlgoliaSuggestionsResult => {
	const [hits, setHits] = useState<AlgoliaProductHit[]>([]);
	const [terms, setTerms] = useState<AlgoliaSuggestionTerm[]>([]);
	const [queryId, setQueryId] = useState('');
	const [indexName, setIndexName] = useState('');
	const [algoliaLoading, setAlgoliaLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);
	const requestIdRef = useRef(0);
	const tokenPushedRef = useRef(false);

	useEffect(() => {
		if (!tokenPushedRef.current) {
			pushAlgoliaUserToken(getAlgoliaUserTokenFromDocument());
			tokenPushedRef.current = true;
		}
	}, []);

	useEffect(() => {
		if (!isAlgoliaConfigured() || !searchTerm.trim()) {
			setHits([]);
			setTerms([]);
			setQueryId('');
			setAlgoliaLoading(false);
			return;
		}

		const requestId = ++requestIdRef.current;
		setAlgoliaLoading(true);
		setError(null);

		const timeout = window.setTimeout(() => {
			searchAlgoliaSuggestions({ query: searchTerm, count: SUGGESTION_COUNT })
				.then((result) => {
					if (requestId !== requestIdRef.current) return;
					setHits(result?.hits ?? []);
					setTerms(result?.terms ?? []);
					setQueryId(result?.queryId ?? '');
					setIndexName(result?.indexName ?? '');
				})
				.catch((err) => {
					if (requestId !== requestIdRef.current) return;
					setError(err instanceof Error ? err : new Error(String(err)));
					setHits([]);
					setTerms([]);
				})
				.finally(() => {
					if (requestId === requestIdRef.current) setAlgoliaLoading(false);
				});
		}, 250);

		return () => window.clearTimeout(timeout);
	}, [searchTerm]);

	const productIds = useMemo(
		() => hits.map((hit) => hit.inProductGroupWithID).filter((id): id is string => Boolean(id)),
		[hits],
	);

	const { products: vtexProducts, isLoading: vtexLoading } = useProducts(
		{
			type: 'products',
			products: productIds,
			first: SUGGESTION_COUNT,
		},
		{ doNotRun: productIds.length === 0 },
	);

	const ordered = useMemo(() => {
		const merged = orderProductsByAlgoliaHits(hits, vtexProducts, 'productGroup');
		return merged.filter((product) => product.name && isProductInStock(product));
	}, [hits, vtexProducts]);

	const algoliaInsights = useMemo(
		() => buildAlgoliaInsights(hits, ordered, queryId, indexName),
		[hits, ordered, queryId, indexName],
	);

	useEffect(() => {
		if (algoliaInsights?.queryId) pushAlgoliaHitsViewed(algoliaInsights.queryId);
	}, [algoliaInsights?.queryId]);

	const suggestionProducts = ordered as unknown as SuggestionProduct[];
	const suggestionTerms = terms.map((term) => ({ value: term.value })) as SuggestionTerm[];

	return {
		error,
		products: suggestionProducts,
		terms: suggestionTerms,
		loading: algoliaLoading || (productIds.length > 0 && vtexLoading),
		algoliaInsights,
		algoliaIndex: indexName || undefined,
	};
};
