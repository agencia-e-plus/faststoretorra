import type { SearchClient } from 'algoliasearch/lite';
import { getAlgoliaApplicationId, getAlgoliaSearchApiKey, isAlgoliaConfigured } from './config';
import { getAlgoliaUserTokenFromDocument } from './userToken';

let clientPromise: Promise<SearchClient> | null = null;

export const getAlgoliaSearchClient = async (): Promise<SearchClient | null> => {
	if (!isAlgoliaConfigured()) return null;
	if (clientPromise) return clientPromise;

	const applicationId = getAlgoliaApplicationId();
	const searchApiKey = getAlgoliaSearchApiKey();
	clientPromise = import('algoliasearch/lite')
		.then(({ default: algoliasearch }) => algoliasearch(applicationId, searchApiKey))
		.catch((error) => {
			clientPromise = null;
			throw error;
		});
	return clientPromise;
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
