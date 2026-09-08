/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 */
const documents = {
    "\n  fragment ProductSummary_product on StoreProduct {\n    id: productID\n    slug\n    sku\n    brand { name brandName: name }\n    name\n    gtin\n    unitMultiplier\n    isVariantOf {\n      productGroupID\n      name\n    skuVariants { allVariantProducts { name productID } allVariantsByName activeVariations slugsMap availableVariations }\n    }\n    image { url alternateName }\n    offers {\n      lowPrice\n      lowPriceWithTaxes\n      offers { availability price listPrice listPriceWithTaxes priceWithTaxes quantity seller { identifier } }\n    }\n    additionalProperty { propertyID name value valueReference }\n    hasSpecifications\n    advertisement { adId adResponseId }\n    deliveryPromiseBadges { typeName }\n  }\n": types.ProductSummary_ProductFragmentDoc,
    "\n  fragment SearchEvent_metadata on SearchMetadata {\n    isTermMisspelled\n    logicalOperator\n    fuzzy\n  }\n": types.SearchEvent_MetadataFragmentDoc,
    "\n  fragment Filter_facets on StoreFacet {\n    ... on StoreFacetRange {\n      key label\n      min { selected absolute }\n      max { selected absolute }\n      __typename\n    }\n    ... on StoreFacetBoolean {\n      key label\n      values { label value selected quantity }\n      __typename\n    }\n  }\n": types.Filter_FacetsFragmentDoc,
    "\n  query ClientManyProductsQuery(\n    $first: Int!\n    $after: String\n    $sort: StoreSort!\n    $term: String!\n    $selectedFacets: [IStoreSelectedFacet!]!\n    $sponsoredCount: Int\n  ) {\n    ...ClientManyProducts\n    search(first: $first, after: $after, sort: $sort, term: $term, selectedFacets: $selectedFacets, sponsoredCount: $sponsoredCount) {\n      products {\n        pageInfo { totalCount }\n        edges { node { ...ProductSummary_product } }\n      }\n    }\n  }\n": types.ClientManyProductsQueryDocument,
    "\n  query ClientProductQuery($locator: [IStoreSelectedFacet!]!) {\n    ...ClientProduct\n    product(locator: $locator) { ...ProductSummary_product }\n  }\n": types.ClientProductQueryDocument,
    "\n  query ClientSearchSuggestionsQuery($term: String!, $selectedFacets: [IStoreSelectedFacet!]) {\n    search(first: 5, term: $term, selectedFacets: $selectedFacets) {\n      suggestions { terms { value } products { ...ProductSummary_product } }\n      products { pageInfo { totalCount } }\n      metadata { ...SearchEvent_metadata }\n      searchId\n    }\n  }\n": types.ClientSearchSuggestionsQueryDocument,
    "\n  query ClientShippingSimulationQuery($postalCode: String!, $country: String!, $items: [IShippingItem!]!) {\n    ...ClientShippingSimulation\n    shipping(items: $items, postalCode: $postalCode, country: $country) {\n      logisticsInfo { slas { carrier price availableDeliveryWindows { startDateUtc endDateUtc price listPrice } shippingEstimate localizedEstimates deliveryChannel } }\n      address { city neighborhood state }\n    }\n  }\n": types.ClientShippingSimulationQueryDocument,
    "\n  query ServerProductQuery($locator: [IStoreSelectedFacet!]!) {\n    ...ServerProduct\n    product(locator: $locator) {\n      id: productID\n      seo { title description canonical }\n      brand { name }\n      sku gtin mpn name description releaseDate\n      breadcrumbList { itemListElement { item name position } }\n      image { url alternateName }\n      offers {\n        lowPrice highPrice lowPriceWithTaxes priceCurrency\n        offers { availability price priceValidUntil priceCurrency itemCondition seller { identifier } }\n      }\n      isVariantOf { productGroupID }\n      ...ProductSummary_product\n    }\n  }\n": types.ServerProductQueryDocument,
    "\n  query ServerCollectionPageQuery($slug: String!) {\n    collection(slug: $slug) {\n      id\n      seo { title description }\n      breadcrumbList { itemListElement { item name position } }\n      meta { selectedFacets { key value } }\n    }\n  }\n": types.ServerCollectionPageQueryDocument,
    "\n  mutation ValidateCartMutation($cart: IStoreCart!, $session: IStoreSession!) {\n    validateCart(cart: $cart, session: $session) {\n      order {\n        orderNumber\n        acceptedOffer {\n          seller { identifier }\n          quantity price priceWithTaxes listPrice listPriceWithTaxes isGift\n          itemOffered {\n            sku name unitMultiplier gtin\n            image { url alternateName }\n            brand { name }\n            isVariantOf { productGroupID name skuVariants { activeVariations slugsMap availableVariations } }\n            additionalProperty { propertyID name value valueReference }\n          }\n        }\n        shouldSplitItem\n      }\n      messages { text status }\n    }\n  }\n": types.ValidateCartMutationDocument,
    "\n  mutation ValidateSession($session: IStoreSession!, $search: String!) {\n    validateSession(session: $session, search: $search) {\n      locale\n      channel\n      country\n      addressType\n      postalCode\n      city\n      deliveryMode { deliveryChannel deliveryMethod deliveryWindow { startDate endDate } }\n      geoCoordinates { latitude longitude }\n      currency { code symbol }\n      person { id email givenName familyName }\n      b2b { customerId isRepresentative unitName unitId firstName lastName userName userEmail savedPostalCode contractName organizationManager }\n      marketingData { utmCampaign utmMedium utmSource utmiCampaign utmiPage utmiPart }\n      refreshAfter\n    }\n  }\n": types.ValidateSessionDocument,
    "\n\tfragment ClientManyProducts on Query {\n\t\tsearch(\n\t\t\tfirst: $first\n\t\t\tafter: $after\n\t\t\tsort: $sort\n\t\t\tterm: $term\n\t\t\tselectedFacets: $selectedFacets\n\t\t\tsponsoredCount: $sponsoredCount\n\t\t) {\n\t\t\tproducts {\n\t\t\t\tpageInfo {\n\t\t\t\t\ttotalCount\n\t\t\t\t}\n\t\t\t\tedges {\n\t\t\t\t\tnode {\n\t\t\t\t\t\t...ProductSummary_product\n\t\t\t\t\t\toffers {\n\t\t\t\t\t\t\tlowPrice\n\t\t\t\t\t\t\tlowPriceWithTaxes\n\t\t\t\t\t\t\toffers {\n\t\t\t\t\t\t\t\tavailability\n\t\t\t\t\t\t\t\tprice\n\t\t\t\t\t\t\t\tlistPrice\n\t\t\t\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\t\t\t\tquantity\n\t\t\t\t\t\t\t\tseller {\n\t\t\t\t\t\t\t\t\tidentifier\n\t\t\t\t\t\t\t\t}\n\t\t\t\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\t\t\t\tpriceType\n\t\t\t\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t\t\t\t}\n\t\t\t\t\t\t\t}\n\t\t\t\t\t\t}\n\t\t\t\t\t\tcustomProperties {\n\t\t\t\t\t\t\tname\n\t\t\t\t\t\t\toriginalName\n\t\t\t\t\t\t\tvalues\n\t\t\t\t\t\t}\n\t\t\t\t\t\tdescription\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n": types.ClientManyProductsFragmentDoc,
    "\n\tfragment ClientProduct on Query {\n\t\tproduct(locator: $locator) {\n\t\t\toffers {\n\t\t\t\tlowPrice\n\t\t\t\tlowPriceWithTaxes\n\t\t\t\toffers {\n\t\t\t\t\tavailability\n\t\t\t\t\tprice\n\t\t\t\t\tlistPrice\n\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\tquantity\n\t\t\t\t\tseller {\n\t\t\t\t\t\tidentifier\n\t\t\t\t\t}\n\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\tpriceType\n\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\tcustomProperties {\n\t\t\t\tname\n\t\t\t\toriginalName\n\t\t\t\tvalues\n\t\t\t}\n\t\t\tdescription\n\t\t}\n\t}\n": types.ClientProductFragmentDoc,
    "\n\tfragment ClientShippingSimulation on Query {\n\t\tshipping(items: $items, postalCode: $postalCode, country: $country) {\n\t\t\tlogisticsInfo {\n\t\t\t\tslas {\n\t\t\t\t\tid\n\t\t\t\t\tname\n\t\t\t\t\tcarrier\n\t\t\t\t\tprice\n\t\t\t\t\tshippingEstimate\n\t\t\t\t\tlocalizedEstimates\n\t\t\t\t\tdeliveryChannel\n\t\t\t\t\tpickupPointId\n\t\t\t\t\tpickupDistance\n\t\t\t\t\tpickupStoreInfo {\n\t\t\t\t\t\tfriendlyName\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\taddress {\n\t\t\t\tcity\n\t\t\t\tneighborhood\n\t\t\t\tstate\n\t\t\t}\n\t\t}\n\t}\n": types.ClientShippingSimulationFragmentDoc,
    "\n\tfragment ServerProduct on Query {\n\t\tproduct(locator: $locator) {\n\t\t\toffers {\n\t\t\t\tlowPrice\n\t\t\t\tlowPriceWithTaxes\n\t\t\t\toffers {\n\t\t\t\t\tavailability\n\t\t\t\t\tprice\n\t\t\t\t\tlistPrice\n\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\tquantity\n\t\t\t\t\tseller {\n\t\t\t\t\t\tidentifier\n\t\t\t\t\t}\n\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\tpriceType\n\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\tcustomProperties {\n\t\t\t\tname\n\t\t\t\toriginalName\n\t\t\t\tvalues\n\t\t\t}\n\t\t\tdescription\n\t\t}\n\t}\n": types.ServerProductFragmentDoc,
    "\n  query OurStores($lat: Float, $lon: Float) {\n    ourStores(lat: $lat, lon: $lon) {\n      name\n      city\n      address2\n      addressFull\n      zipcode\n      region\n      openHours {\n        monday\n        tuesday\n        wednesday\n        thursday\n        friday\n        saturday\n        sunday\n      }\n      specificHours {\n        open {\n          startsAt\n          openHours\n        }\n        close {\n          startsAt\n          openHours\n        }\n      }\n      contacts {\n        email\n        phoneNumbers\n        name\n        fax\n        partooPhoneNumber\n      }\n      dist\n      lat\n      lon\n      neighborhood\n      customFields {\n        id\n        type\n        order\n        name\n        value\n      }\n      status\n    }\n  }\n": types.OurStoresDocument,
    "\n  query MasterdataCouponExists($name: String!) {\n    masterdataCouponExists(name: $name)\n  }\n": types.MasterdataCouponExistsDocument,
    "\n  query OrderFormCoupon($orderFormId: String!) {\n    orderFormCoupon(orderFormId: $orderFormId)\n  }\n": types.OrderFormCouponDocument,
    "\n  query OrderFormTotals($orderFormId: String!) {\n    orderFormTotals(orderFormId: $orderFormId) {\n      coupon\n      discounts\n      itemsTotal\n    }\n  }\n": types.OrderFormTotalsDocument,
    "\n  mutation ApplyOrderFormCoupon($orderFormId: String!, $text: String!) {\n    applyOrderFormCoupon(orderFormId: $orderFormId, text: $text) {\n      coupon\n      discounts\n      itemsTotal\n      messages {\n        code\n        text\n      }\n    }\n  }\n": types.ApplyOrderFormCouponDocument,
    "\n  query GetCrossSellingIds(\n    $crossSellingType: CrossSellingType!\n    $productId: ID!\n  ) {\n    getCrossSellingIds(\n      crossSellingType: $crossSellingType\n      productId: $productId\n    )\n  }\n": types.GetCrossSellingIdsDocument,
    "\n  query GetIntelligentSearchFacets(\n    $term: String\n    $selectedFacets: [IStoreSelectedFacet!]\n    $sort: StoreSort\n    $first: Int\n    $after: String\n  ) {\n    intelligentSearchFacets(\n      term: $term\n      selectedFacets: $selectedFacets\n      sort: $sort\n      first: $first\n      after: $after\n    ) {\n      ...IntelligentSearch_facets\n    }\n  }\n\n  fragment IntelligentSearch_facets on StoreFacet {\n    ... on StoreFacetRange {\n      key\n      label\n      min {\n        selected\n        absolute\n      }\n      max {\n        selected\n        absolute\n      }\n      __typename\n    }\n    ... on StoreFacetBoolean {\n      key\n      label\n      values {\n        label\n        value\n        selected\n        quantity\n      }\n      __typename\n    }\n  }\n": types.GetIntelligentSearchFacetsDocument,
    "\n  query GetProductAnalysisCategoryTree($categoryLevels: Int) {\n    productAnalysisCategoryTree(categoryLevels: $categoryLevels) {\n      id\n      name\n      url\n      children {\n        id\n        name\n        url\n        children {\n          id\n          name\n          url\n        }\n      }\n    }\n  }\n": types.GetProductAnalysisCategoryTreeDocument,
    "\n  query GetProductAnalysisSearch($productId: ID!) {\n    productAnalysisSearch(productId: $productId) {\n      productGroupId\n      similarProductGroupIds\n      listingProductGroupIds\n      categoriesIds {\n        ids\n      }\n      categoryProperties {\n        name\n        value\n        propertyID\n      }\n      categoryPath\n      breadcrumbList {\n        itemListElement {\n          name\n          item\n          position\n        }\n        numberOfItems\n      }\n    }\n  }\n": types.GetProductAnalysisSearchDocument,
    "\n  query Wishlist($userId: String!) {\n    wishlist(userId: $userId) {\n      id\n      userId\n      items {\n        id\n        userId\n        productId\n        skuId\n      }\n    }\n  }\n": types.WishlistDocument,
    "\n  mutation AddWishlistItem($userId: String!, $item: WishlistItemInput!) {\n    addWishlistItem(userId: $userId, item: $item) {\n      id\n      userId\n    }\n  }\n": types.AddWishlistItemDocument,
    "\n  mutation RemoveWishlistItem($userId: String!, $productId: String!, $skuId: String!) {\n    removeWishlistItem(userId: $userId, productId: $productId, skuId: $skuId) {\n      id\n      userId\n    }\n  }\n": types.RemoveWishlistItemDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  fragment ProductSummary_product on StoreProduct {\n    id: productID\n    slug\n    sku\n    brand { name brandName: name }\n    name\n    gtin\n    unitMultiplier\n    isVariantOf {\n      productGroupID\n      name\n    skuVariants { allVariantProducts { name productID } allVariantsByName activeVariations slugsMap availableVariations }\n    }\n    image { url alternateName }\n    offers {\n      lowPrice\n      lowPriceWithTaxes\n      offers { availability price listPrice listPriceWithTaxes priceWithTaxes quantity seller { identifier } }\n    }\n    additionalProperty { propertyID name value valueReference }\n    hasSpecifications\n    advertisement { adId adResponseId }\n    deliveryPromiseBadges { typeName }\n  }\n"): typeof import('./graphql').ProductSummary_ProductFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  fragment SearchEvent_metadata on SearchMetadata {\n    isTermMisspelled\n    logicalOperator\n    fuzzy\n  }\n"): typeof import('./graphql').SearchEvent_MetadataFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  fragment Filter_facets on StoreFacet {\n    ... on StoreFacetRange {\n      key label\n      min { selected absolute }\n      max { selected absolute }\n      __typename\n    }\n    ... on StoreFacetBoolean {\n      key label\n      values { label value selected quantity }\n      __typename\n    }\n  }\n"): typeof import('./graphql').Filter_FacetsFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ClientManyProductsQuery(\n    $first: Int!\n    $after: String\n    $sort: StoreSort!\n    $term: String!\n    $selectedFacets: [IStoreSelectedFacet!]!\n    $sponsoredCount: Int\n  ) {\n    ...ClientManyProducts\n    search(first: $first, after: $after, sort: $sort, term: $term, selectedFacets: $selectedFacets, sponsoredCount: $sponsoredCount) {\n      products {\n        pageInfo { totalCount }\n        edges { node { ...ProductSummary_product } }\n      }\n    }\n  }\n"): typeof import('./graphql').ClientManyProductsQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ClientProductQuery($locator: [IStoreSelectedFacet!]!) {\n    ...ClientProduct\n    product(locator: $locator) { ...ProductSummary_product }\n  }\n"): typeof import('./graphql').ClientProductQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ClientSearchSuggestionsQuery($term: String!, $selectedFacets: [IStoreSelectedFacet!]) {\n    search(first: 5, term: $term, selectedFacets: $selectedFacets) {\n      suggestions { terms { value } products { ...ProductSummary_product } }\n      products { pageInfo { totalCount } }\n      metadata { ...SearchEvent_metadata }\n      searchId\n    }\n  }\n"): typeof import('./graphql').ClientSearchSuggestionsQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ClientShippingSimulationQuery($postalCode: String!, $country: String!, $items: [IShippingItem!]!) {\n    ...ClientShippingSimulation\n    shipping(items: $items, postalCode: $postalCode, country: $country) {\n      logisticsInfo { slas { carrier price availableDeliveryWindows { startDateUtc endDateUtc price listPrice } shippingEstimate localizedEstimates deliveryChannel } }\n      address { city neighborhood state }\n    }\n  }\n"): typeof import('./graphql').ClientShippingSimulationQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ServerProductQuery($locator: [IStoreSelectedFacet!]!) {\n    ...ServerProduct\n    product(locator: $locator) {\n      id: productID\n      seo { title description canonical }\n      brand { name }\n      sku gtin mpn name description releaseDate\n      breadcrumbList { itemListElement { item name position } }\n      image { url alternateName }\n      offers {\n        lowPrice highPrice lowPriceWithTaxes priceCurrency\n        offers { availability price priceValidUntil priceCurrency itemCondition seller { identifier } }\n      }\n      isVariantOf { productGroupID }\n      ...ProductSummary_product\n    }\n  }\n"): typeof import('./graphql').ServerProductQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query ServerCollectionPageQuery($slug: String!) {\n    collection(slug: $slug) {\n      id\n      seo { title description }\n      breadcrumbList { itemListElement { item name position } }\n      meta { selectedFacets { key value } }\n    }\n  }\n"): typeof import('./graphql').ServerCollectionPageQueryDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ValidateCartMutation($cart: IStoreCart!, $session: IStoreSession!) {\n    validateCart(cart: $cart, session: $session) {\n      order {\n        orderNumber\n        acceptedOffer {\n          seller { identifier }\n          quantity price priceWithTaxes listPrice listPriceWithTaxes isGift\n          itemOffered {\n            sku name unitMultiplier gtin\n            image { url alternateName }\n            brand { name }\n            isVariantOf { productGroupID name skuVariants { activeVariations slugsMap availableVariations } }\n            additionalProperty { propertyID name value valueReference }\n          }\n        }\n        shouldSplitItem\n      }\n      messages { text status }\n    }\n  }\n"): typeof import('./graphql').ValidateCartMutationDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ValidateSession($session: IStoreSession!, $search: String!) {\n    validateSession(session: $session, search: $search) {\n      locale\n      channel\n      country\n      addressType\n      postalCode\n      city\n      deliveryMode { deliveryChannel deliveryMethod deliveryWindow { startDate endDate } }\n      geoCoordinates { latitude longitude }\n      currency { code symbol }\n      person { id email givenName familyName }\n      b2b { customerId isRepresentative unitName unitId firstName lastName userName userEmail savedPostalCode contractName organizationManager }\n      marketingData { utmCampaign utmMedium utmSource utmiCampaign utmiPage utmiPart }\n      refreshAfter\n    }\n  }\n"): typeof import('./graphql').ValidateSessionDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n\tfragment ClientManyProducts on Query {\n\t\tsearch(\n\t\t\tfirst: $first\n\t\t\tafter: $after\n\t\t\tsort: $sort\n\t\t\tterm: $term\n\t\t\tselectedFacets: $selectedFacets\n\t\t\tsponsoredCount: $sponsoredCount\n\t\t) {\n\t\t\tproducts {\n\t\t\t\tpageInfo {\n\t\t\t\t\ttotalCount\n\t\t\t\t}\n\t\t\t\tedges {\n\t\t\t\t\tnode {\n\t\t\t\t\t\t...ProductSummary_product\n\t\t\t\t\t\toffers {\n\t\t\t\t\t\t\tlowPrice\n\t\t\t\t\t\t\tlowPriceWithTaxes\n\t\t\t\t\t\t\toffers {\n\t\t\t\t\t\t\t\tavailability\n\t\t\t\t\t\t\t\tprice\n\t\t\t\t\t\t\t\tlistPrice\n\t\t\t\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\t\t\t\tquantity\n\t\t\t\t\t\t\t\tseller {\n\t\t\t\t\t\t\t\t\tidentifier\n\t\t\t\t\t\t\t\t}\n\t\t\t\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\t\t\t\tpriceType\n\t\t\t\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t\t\t\t}\n\t\t\t\t\t\t\t}\n\t\t\t\t\t\t}\n\t\t\t\t\t\tcustomProperties {\n\t\t\t\t\t\t\tname\n\t\t\t\t\t\t\toriginalName\n\t\t\t\t\t\t\tvalues\n\t\t\t\t\t\t}\n\t\t\t\t\t\tdescription\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}\n"): typeof import('./graphql').ClientManyProductsFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n\tfragment ClientProduct on Query {\n\t\tproduct(locator: $locator) {\n\t\t\toffers {\n\t\t\t\tlowPrice\n\t\t\t\tlowPriceWithTaxes\n\t\t\t\toffers {\n\t\t\t\t\tavailability\n\t\t\t\t\tprice\n\t\t\t\t\tlistPrice\n\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\tquantity\n\t\t\t\t\tseller {\n\t\t\t\t\t\tidentifier\n\t\t\t\t\t}\n\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\tpriceType\n\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\tcustomProperties {\n\t\t\t\tname\n\t\t\t\toriginalName\n\t\t\t\tvalues\n\t\t\t}\n\t\t\tdescription\n\t\t}\n\t}\n"): typeof import('./graphql').ClientProductFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n\tfragment ClientShippingSimulation on Query {\n\t\tshipping(items: $items, postalCode: $postalCode, country: $country) {\n\t\t\tlogisticsInfo {\n\t\t\t\tslas {\n\t\t\t\t\tid\n\t\t\t\t\tname\n\t\t\t\t\tcarrier\n\t\t\t\t\tprice\n\t\t\t\t\tshippingEstimate\n\t\t\t\t\tlocalizedEstimates\n\t\t\t\t\tdeliveryChannel\n\t\t\t\t\tpickupPointId\n\t\t\t\t\tpickupDistance\n\t\t\t\t\tpickupStoreInfo {\n\t\t\t\t\t\tfriendlyName\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\taddress {\n\t\t\t\tcity\n\t\t\t\tneighborhood\n\t\t\t\tstate\n\t\t\t}\n\t\t}\n\t}\n"): typeof import('./graphql').ClientShippingSimulationFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n\tfragment ServerProduct on Query {\n\t\tproduct(locator: $locator) {\n\t\t\toffers {\n\t\t\t\tlowPrice\n\t\t\t\tlowPriceWithTaxes\n\t\t\t\toffers {\n\t\t\t\t\tavailability\n\t\t\t\t\tprice\n\t\t\t\t\tlistPrice\n\t\t\t\t\tlistPriceWithTaxes\n\t\t\t\t\tpriceWithTaxes\n\t\t\t\t\tquantity\n\t\t\t\t\tseller {\n\t\t\t\t\t\tidentifier\n\t\t\t\t\t}\n\t\t\t\t\tpriceSpecification {\n\t\t\t\t\t\tpriceComponentType\n\t\t\t\t\t\tpriceType\n\t\t\t\t\t\tbillingDuration\n\t\t\t\t\t\tbillingIncrement\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\tcustomProperties {\n\t\t\t\tname\n\t\t\t\toriginalName\n\t\t\t\tvalues\n\t\t\t}\n\t\t\tdescription\n\t\t}\n\t}\n"): typeof import('./graphql').ServerProductFragmentDoc;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query OurStores($lat: Float, $lon: Float) {\n    ourStores(lat: $lat, lon: $lon) {\n      name\n      city\n      address2\n      addressFull\n      zipcode\n      region\n      openHours {\n        monday\n        tuesday\n        wednesday\n        thursday\n        friday\n        saturday\n        sunday\n      }\n      specificHours {\n        open {\n          startsAt\n          openHours\n        }\n        close {\n          startsAt\n          openHours\n        }\n      }\n      contacts {\n        email\n        phoneNumbers\n        name\n        fax\n        partooPhoneNumber\n      }\n      dist\n      lat\n      lon\n      neighborhood\n      customFields {\n        id\n        type\n        order\n        name\n        value\n      }\n      status\n    }\n  }\n"): typeof import('./graphql').OurStoresDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query MasterdataCouponExists($name: String!) {\n    masterdataCouponExists(name: $name)\n  }\n"): typeof import('./graphql').MasterdataCouponExistsDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query OrderFormCoupon($orderFormId: String!) {\n    orderFormCoupon(orderFormId: $orderFormId)\n  }\n"): typeof import('./graphql').OrderFormCouponDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query OrderFormTotals($orderFormId: String!) {\n    orderFormTotals(orderFormId: $orderFormId) {\n      coupon\n      discounts\n      itemsTotal\n    }\n  }\n"): typeof import('./graphql').OrderFormTotalsDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation ApplyOrderFormCoupon($orderFormId: String!, $text: String!) {\n    applyOrderFormCoupon(orderFormId: $orderFormId, text: $text) {\n      coupon\n      discounts\n      itemsTotal\n      messages {\n        code\n        text\n      }\n    }\n  }\n"): typeof import('./graphql').ApplyOrderFormCouponDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetCrossSellingIds(\n    $crossSellingType: CrossSellingType!\n    $productId: ID!\n  ) {\n    getCrossSellingIds(\n      crossSellingType: $crossSellingType\n      productId: $productId\n    )\n  }\n"): typeof import('./graphql').GetCrossSellingIdsDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetIntelligentSearchFacets(\n    $term: String\n    $selectedFacets: [IStoreSelectedFacet!]\n    $sort: StoreSort\n    $first: Int\n    $after: String\n  ) {\n    intelligentSearchFacets(\n      term: $term\n      selectedFacets: $selectedFacets\n      sort: $sort\n      first: $first\n      after: $after\n    ) {\n      ...IntelligentSearch_facets\n    }\n  }\n\n  fragment IntelligentSearch_facets on StoreFacet {\n    ... on StoreFacetRange {\n      key\n      label\n      min {\n        selected\n        absolute\n      }\n      max {\n        selected\n        absolute\n      }\n      __typename\n    }\n    ... on StoreFacetBoolean {\n      key\n      label\n      values {\n        label\n        value\n        selected\n        quantity\n      }\n      __typename\n    }\n  }\n"): typeof import('./graphql').GetIntelligentSearchFacetsDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetProductAnalysisCategoryTree($categoryLevels: Int) {\n    productAnalysisCategoryTree(categoryLevels: $categoryLevels) {\n      id\n      name\n      url\n      children {\n        id\n        name\n        url\n        children {\n          id\n          name\n          url\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').GetProductAnalysisCategoryTreeDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query GetProductAnalysisSearch($productId: ID!) {\n    productAnalysisSearch(productId: $productId) {\n      productGroupId\n      similarProductGroupIds\n      listingProductGroupIds\n      categoriesIds {\n        ids\n      }\n      categoryProperties {\n        name\n        value\n        propertyID\n      }\n      categoryPath\n      breadcrumbList {\n        itemListElement {\n          name\n          item\n          position\n        }\n        numberOfItems\n      }\n    }\n  }\n"): typeof import('./graphql').GetProductAnalysisSearchDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query Wishlist($userId: String!) {\n    wishlist(userId: $userId) {\n      id\n      userId\n      items {\n        id\n        userId\n        productId\n        skuId\n      }\n    }\n  }\n"): typeof import('./graphql').WishlistDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation AddWishlistItem($userId: String!, $item: WishlistItemInput!) {\n    addWishlistItem(userId: $userId, item: $item) {\n      id\n      userId\n    }\n  }\n"): typeof import('./graphql').AddWishlistItemDocument;
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation RemoveWishlistItem($userId: String!, $productId: String!, $skuId: String!) {\n    removeWishlistItem(userId: $userId, productId: $productId, skuId: $skuId) {\n      id\n      userId\n    }\n  }\n"): typeof import('./graphql').RemoveWishlistItemDocument;


export function gql(source: string) {
  return (documents as any)[source] ?? {};
}
