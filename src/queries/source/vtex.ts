import { gql } from 'src/faststore/api';

export const masterdataCouponExistsQuerySource = gql(`
  query MasterdataCouponExists($name: String!) {
    masterdataCouponExists(name: $name)
  }
`);

export const orderFormCouponQuerySource = gql(`
  query OrderFormCoupon($orderFormId: String!) {
    orderFormCoupon(orderFormId: $orderFormId)
  }
`);

export const orderFormTotalsQuerySource = gql(`
  query OrderFormTotals($orderFormId: String!) {
    orderFormTotals(orderFormId: $orderFormId) {
      coupon
      discounts
      itemsTotal
    }
  }
`);

export const applyOrderFormCouponMutationSource = gql(`
  mutation ApplyOrderFormCoupon($orderFormId: String!, $text: String!) {
    applyOrderFormCoupon(orderFormId: $orderFormId, text: $text) {
      coupon
      discounts
      itemsTotal
      messages {
        code
        text
      }
    }
  }
`);

export const getCrossSellingIdsQuerySource = gql(`
  query GetCrossSellingIds(
    $crossSellingType: CrossSellingType!
    $productId: ID!
  ) {
    getCrossSellingIds(
      crossSellingType: $crossSellingType
      productId: $productId
    )
  }
`);

export const getIntelligentSearchFacetsQuerySource = gql(`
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

export const getProductAnalysisCategoryTreeQuerySource = gql(`
  query GetProductAnalysisCategoryTree($categoryLevels: Int) {
    productAnalysisCategoryTree(categoryLevels: $categoryLevels) {
      id
      name
      url
      children {
        id
        name
        url
        children {
          id
          name
          url
        }
      }
    }
  }
`);

export const getProductAnalysisSearchQuerySource = gql(`
  query GetProductAnalysisSearch($productId: ID!) {
    productAnalysisSearch(productId: $productId) {
      productGroupId
      similarProductGroupIds
      listingProductGroupIds
      categoriesIds {
        ids
      }
      categoryProperties {
        name
        value
        propertyID
      }
      categoryPath
      breadcrumbList {
        itemListElement {
          name
          item
          position
        }
        numberOfItems
      }
    }
  }
`);
