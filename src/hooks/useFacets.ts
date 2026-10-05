import { useMemo, useRef } from 'react';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import {
	GetIntelligentSearchFacetsDocument,
	type GetIntelligentSearchFacetsQuery,
	type GetIntelligentSearchFacetsQueryVariables,
	type IntelligentSearch_FacetsFragment,
} from '@faststore/core/api';

type QueryOptions = Parameters<
	typeof useQuery<GetIntelligentSearchFacetsQuery, GetIntelligentSearchFacetsQueryVariables>
>[2];

export type Facet = IntelligentSearch_FacetsFragment;

export const useFacetsQuery = (variables: GetIntelligentSearchFacetsQueryVariables, options?: QueryOptions) => {
	return useQuery<GetIntelligentSearchFacetsQuery, GetIntelligentSearchFacetsQueryVariables>(
		GetIntelligentSearchFacetsDocument,
		variables,
		options,
	);
};

export type UseFacetsResult = {
	isLoading: boolean;
	facets: Facet[];
};

export const useFacets = (
	variables: GetIntelligentSearchFacetsQueryVariables,
	options?: { doNotRun?: boolean },
): UseFacetsResult => {
	const facetsRef = useRef<Facet[]>([]);

	const { data, isLoading, error } = useFacetsQuery(variables, {
		doNotRun: options?.doNotRun,
	});

	if (error) throw error;

	const facets = useMemo(() => {
		if (options?.doNotRun) return [];

		const nextFacets = data?.intelligentSearchFacets;

		if (nextFacets?.length) {
			facetsRef.current = nextFacets;
		}

		return facetsRef.current;
	}, [data, options?.doNotRun]);

	return {
		isLoading: options?.doNotRun ? false : isLoading,
		facets,
	};
};
