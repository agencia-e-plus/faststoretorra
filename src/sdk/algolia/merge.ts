import type { Product } from '../vtex/product';
import type { AlgoliaHitInsight, AlgoliaInsights, AlgoliaProductHit } from './types';
import { getAnalyticsConsent } from '../../components/sections/third-party-scripts/useAnalyticsConsent';

export const getAlgoliaHitInsight = (
	insights: AlgoliaInsights | null | undefined,
	index: number,
): AlgoliaHitInsight | undefined => insights?.hits[index];

export const buildAlgoliaInsights = (
	hits: AlgoliaProductHit[],
	displayedProducts: Product[],
	queryId: string,
	indexName: string,
	page = 0,
	hitsPerPage = 0,
): AlgoliaInsights | null => {
	if (!queryId || !hits.length || !displayedProducts.length) return null;

	const objectIdByGroupId = new Map(
		hits
			.filter((hit) => hit.inProductGroupWithID)
			.map((hit) => [String(hit.inProductGroupWithID), hit.objectID || hit.productID]),
	);

	const objectIdBySku = new Map(hits.map((hit) => [String(hit.productID), hit.objectID || hit.productID]));

	const insightHits: AlgoliaHitInsight[] = [];

	displayedProducts.forEach((product, index) => {
		const groupId = product.isVariantOf?.productGroupID;
		const objectId =
			(groupId ? objectIdByGroupId.get(String(groupId)) : undefined) ?? objectIdBySku.get(String(product.sku));

		if (!objectId) return;

		insightHits.push({
			objectId,
			queryId,
			position: index + 1 + page * hitsPerPage,
		});
	});

	if (!insightHits.length) return null;

	return { indexName, queryId, hits: insightHits };
};

export const orderProductsByAlgoliaHits = (
	hits: AlgoliaProductHit[],
	vtexProducts: Product[],
	matchBy: 'productGroup' | 'sku' = 'productGroup',
): Product[] => {
	const byKey = new Map<string, Product>();

	for (const product of vtexProducts) {
		if (matchBy === 'sku') {
			byKey.set(String(product.sku), product);
		} else if (product.isVariantOf?.productGroupID) {
			byKey.set(String(product.isVariantOf.productGroupID), product);
		}
	}

	return hits
		.map((hit) => {
			const key = matchBy === 'sku' ? String(hit.productID) : String(hit.inProductGroupWithID ?? '');
			return byKey.get(key);
		})
		.filter((product): product is Product => Boolean(product?.name));
};

export const isProductInStock = (product: Product): boolean => {
	const offers = product.offers?.offers ?? [];
	if (offers.length === 0) return false;
	return offers.some((offer) => offer.availability === 'https://schema.org/InStock' || (offer.quantity ?? 0) > 0);
};

export const pushAlgoliaHitsViewed = (queryId?: string) => {
	if (typeof window === 'undefined' || !queryId || !getAnalyticsConsent()) return;
	const w = window as Window & { dataLayer?: Record<string, unknown>[] };
	w.dataLayer = w.dataLayer ?? [];
	w.dataLayer.push({ event: 'Hits Viewed' });
};

export const pushAlgoliaUserToken = (userToken?: string) => {
	if (typeof window === 'undefined' || !userToken || !getAnalyticsConsent()) return;
	const w = window as Window & { dataLayer?: Record<string, unknown>[] };
	w.dataLayer = w.dataLayer ?? [];
	w.dataLayer.push({ algoliaUserToken: userToken });
};
