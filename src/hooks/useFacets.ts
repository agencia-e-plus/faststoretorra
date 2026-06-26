import { useMemo, useRef } from 'react';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import {
	GetIntelligentSearchFacetsDocument,
	type Filter_FacetsFragment,
	type GetIntelligentSearchFacetsQuery,
	type GetIntelligentSearchFacetsQueryVariables,
} from '@faststore/core/api';

type QueryOptions = Parameters<
	typeof useQuery<GetIntelligentSearchFacetsQuery, GetIntelligentSearchFacetsQueryVariables>
>[2];

export type Facet = Filter_FacetsFragment;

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

export const useFacets = (variables: GetIntelligentSearchFacetsQueryVariables): UseFacetsResult => {
	const facetsRef = useRef<Facet[]>([]);

	const { data, isLoading, error } = useFacetsQuery(variables);

	if (error) throw error;

	const facets = useMemo(() => {
		const nextFacets = data?.intelligentSearchFacets;

		if (nextFacets?.length) {
			facetsRef.current = nextFacets;
		}

		return facetsRef.current;
	}, [data]);

	return {
		isLoading,
		facets,
	};
};
