import type { Filter_FacetsFragment, IStoreSelectedFacet } from '@faststore/core/api';
import { formatAlgoliaFacetLabel } from './filters';

type BooleanFacet = Extract<Filter_FacetsFragment, { __typename: 'StoreFacetBoolean' }>;

export const mapAlgoliaFacetsToStoreFacets = (
	facets: Record<string, Record<string, number>> | undefined,
	selectedFacets: IStoreSelectedFacet[] = [],
): BooleanFacet[] => {
	if (!facets) return [];

	return Object.entries(facets)
		.filter(([key]) => key !== 'available')
		.map(([key, values]) => ({
			__typename: 'StoreFacetBoolean' as const,
			key,
			label: formatAlgoliaFacetLabel(key),
			values: Object.entries(values).map(([value, quantity]) => ({
				label: value,
				value,
				quantity,
				selected: selectedFacets.some((facet) => facet.key === key && facet.value === value),
			})),
		}))
		.filter((facet) => facet.values.length > 0);
};
