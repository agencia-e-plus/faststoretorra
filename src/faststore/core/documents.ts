import { gql } from '../api';

export const productSummaryFragment = gql(`
  fragment ProductSummary_product on StoreProduct {
    id: productID
    slug
    sku
    brand { name brandName: name }
    name
    gtin
    unitMultiplier
    isVariantOf {
      productGroupID
      name
    skuVariants { allVariantProducts { name productID } allVariantsByName activeVariations slugsMap availableVariations }
    }
    image { url alternateName }
    offers {
      lowPrice
      lowPriceWithTaxes
      offers { availability price listPrice listPriceWithTaxes priceWithTaxes quantity seller { identifier } }
    }
    additionalProperty { propertyID name value valueReference }
    hasSpecifications
    advertisement { adId adResponseId }
    deliveryPromiseBadges { typeName }
  }
`);

export const searchEventMetadataFragment = gql(`
  fragment SearchEvent_metadata on SearchMetadata {
    isTermMisspelled
    logicalOperator
    fuzzy
  }
`);

export const filterFacetsFragment = gql(`
  fragment Filter_facets on StoreFacet {
    ... on StoreFacetRange {
      key label
      min { selected absolute }
      max { selected absolute }
      __typename
    }
    ... on StoreFacetBoolean {
      key label
      values { label value selected quantity }
      __typename
    }
  }
`);

export const coreClientManyProductsQuery = gql(`
  query ClientManyProductsQuery(
    $first: Int!
    $after: String
    $sort: StoreSort!
    $term: String!
    $selectedFacets: [IStoreSelectedFacet!]!
    $sponsoredCount: Int
  ) {
    ...ClientManyProducts
    search(first: $first, after: $after, sort: $sort, term: $term, selectedFacets: $selectedFacets, sponsoredCount: $sponsoredCount) {
      products {
        pageInfo { totalCount }
        edges { node { ...ProductSummary_product } }
      }
    }
  }
`);

export const coreClientProductQuery = gql(`
  query ClientProductQuery($locator: [IStoreSelectedFacet!]!) {
    ...ClientProduct
    product(locator: $locator) { ...ProductSummary_product }
  }
`);

export const coreClientSearchSuggestionsQuery = gql(`
  query ClientSearchSuggestionsQuery($term: String!, $selectedFacets: [IStoreSelectedFacet!]) {
    search(first: 5, term: $term, selectedFacets: $selectedFacets) {
      suggestions { terms { value } products { ...ProductSummary_product } }
      products { pageInfo { totalCount } }
      metadata { ...SearchEvent_metadata }
      searchId
    }
  }
`);

export const coreClientShippingSimulationQuery = gql(`
  query ClientShippingSimulationQuery($postalCode: String!, $country: String!, $items: [IShippingItem!]!) {
    ...ClientShippingSimulation
    shipping(items: $items, postalCode: $postalCode, country: $country) {
      logisticsInfo { slas { carrier price availableDeliveryWindows { startDateUtc endDateUtc price listPrice } shippingEstimate localizedEstimates deliveryChannel } }
      address { city neighborhood state }
    }
  }
`);

export const coreServerProductQuery = gql(`
  query ServerProductQuery($locator: [IStoreSelectedFacet!]!) {
    ...ServerProduct
    product(locator: $locator) {
      id: productID
      seo { title description canonical }
      brand { name }
      sku gtin mpn name description releaseDate
      breadcrumbList { itemListElement { item name position } }
      image { url alternateName }
      offers {
        lowPrice highPrice lowPriceWithTaxes priceCurrency
        offers { availability price priceValidUntil priceCurrency itemCondition seller { identifier } }
      }
      isVariantOf { productGroupID }
      ...ProductSummary_product
    }
  }
`);

export const coreServerCollectionPageQuery = gql(`
  query ServerCollectionPageQuery($slug: String!) {
    collection(slug: $slug) {
      id
      seo { title description }
      breadcrumbList { itemListElement { item name position } }
      meta { selectedFacets { key value } }
    }
  }
`);

export const coreValidateCartMutation = gql(`
  mutation ValidateCartMutation($cart: IStoreCart!, $session: IStoreSession!) {
    validateCart(cart: $cart, session: $session) {
      order {
        orderNumber
        acceptedOffer {
          seller { identifier }
          quantity price priceWithTaxes listPrice listPriceWithTaxes isGift
          itemOffered {
            sku name unitMultiplier gtin
            image { url alternateName }
            brand { name }
            isVariantOf { productGroupID name skuVariants { activeVariations slugsMap availableVariations } }
            additionalProperty { propertyID name value valueReference }
          }
        }
        shouldSplitItem
      }
      messages { text status }
    }
  }
`);

export const coreValidateSessionMutation = gql(`
  mutation ValidateSession($session: IStoreSession!, $search: String!) {
    validateSession(session: $session, search: $search) {
      locale
      channel
      country
      addressType
      postalCode
      city
      deliveryMode { deliveryChannel deliveryMethod deliveryWindow { startDate endDate } }
      geoCoordinates { latitude longitude }
      currency { code symbol }
      person { id email givenName familyName }
      b2b { customerId isRepresentative unitName unitId firstName lastName userName userEmail savedPostalCode contractName organizationManager }
      marketingData { utmCampaign utmMedium utmSource utmiCampaign utmiPage utmiPart }
      refreshAfter
    }
  }
`);
