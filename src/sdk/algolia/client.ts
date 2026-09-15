import algoliasearch, { type SearchClient } from 'algoliasearch/lite';
import { getAlgoliaApplicationId, getAlgoliaSearchApiKey, isAlgoliaConfigured } from './config';
import { getAlgoliaUserTokenFromDocument } from './userToken';

let client: SearchClient | null = null;

export const getAlgoliaSearchClient = (): SearchClient | null => {
	if (!isAlgoliaConfigured()) return null;
	if (client) return client;

	client = algoliasearch(getAlgoliaApplicationId(), getAlgoliaSearchApiKey());
	return client;
};

export type AlgoliaSearchParams = Record<string, unknown>;

/** Inject clickAnalytics + userToken (parity with Deco apps/deco/algolia.ts proxy). */
export const withInsightsParams = (params: AlgoliaSearchParams = {}): AlgoliaSearchParams => {
	const userToken = typeof document !== 'undefined' ? getAlgoliaUserTokenFromDocument() : undefined;

	return {
		...params,
		clickAnalytics: true,
		...(userToken ? { userToken } : {}),
	};
};
