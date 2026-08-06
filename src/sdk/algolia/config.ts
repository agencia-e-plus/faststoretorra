export type AlgoliaIndexName =
	| 'products'
	| 'products_price_asc'
	| 'products_price_desc'
	| 'products_query_suggestions'
	| (string & {});

export const getAlgoliaApplicationId = () => process.env.NEXT_PUBLIC_ALGOLIA_APPLICATION_ID ?? '';

export const getAlgoliaSearchApiKey = () => process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY ?? '';

export const getAlgoliaProductsIndex = (): AlgoliaIndexName =>
	(process.env.NEXT_PUBLIC_ALGOLIA_PRODUCTS_INDEX as AlgoliaIndexName | undefined) ?? 'products';

export const getAlgoliaSuggestionsIndex = (): AlgoliaIndexName =>
	(process.env.NEXT_PUBLIC_ALGOLIA_SUGGESTIONS_INDEX as AlgoliaIndexName | undefined) ?? 'products_query_suggestions';

export const isAlgoliaConfigured = () => Boolean(getAlgoliaApplicationId() && getAlgoliaSearchApiKey());

export const isAlgoliaEnvEnabled = () => process.env.NEXT_PUBLIC_ALGOLIA_ENABLED === 'true';
