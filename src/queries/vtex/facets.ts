import { gql } from '@faststore/core/api';

export const GET_INTELLIGENT_SEARCH_FACETS_QUERY = gql(`
  query GetIntelligentSearchFacets(
    $term: String
    $selectedFacets: [IStoreSelectedFacet!]
    $sort: StoreSort
    $first: Int
    $after: String
  ) {
    intelligentSearchFacets(
      term: $term
      selectedFacets: $selectedFacets
      sort: $sort
      first: $first
      after: $after
    ) {
      ...IntelligentSearch_facets
    }
  }

  fragment IntelligentSearch_facets on StoreFacet {
    ... on StoreFacetRange {
      key
      label
      min {
        selected
        absolute
      }
      max {
        selected
        absolute
      }
      ranges {
        from
        to
        quantity
        selected
      }
      __typename
    }
    ... on StoreFacetBoolean {
      key
      label
      values {
        label
        value
        selected
        quantity
      }
      __typename
    }
  }
`);
