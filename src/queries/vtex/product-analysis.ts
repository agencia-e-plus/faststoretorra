import { gql } from '@faststore/core/api';

export const GET_PRODUCT_ANALYSIS_CATEGORY_TREE_QUERY = gql(`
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

export const GET_PRODUCT_ANALYSIS_SEARCH_QUERY = gql(`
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
