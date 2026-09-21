import { api, session, storeUrl } from '../../../discovery.config';
import { BASE_URL } from '../../constants';
import { fetchWithTimeout } from '../fetchWithTimeout';
import type { IntelligentSearchFacetsResult } from '../../sdk/vtex/search/types';

const POLICY_KEY = 'trade-policy';
const REGION_KEY = 'region-id';
const FUZZY_KEY = 'fuzzy';
const OPERATOR_KEY = 'operator';
const PICKUP_POINT_KEY = 'pickupPoint';
const SHIPPING_KEY = 'shipping';
const DELIVERY_OPTIONS_KEY = 'delivery-options';
const IN_STOCK_KEY = 'in-stock';

const EXTRA_FACETS_KEYS = new Set([
	POLICY_KEY,
	REGION_KEY,
	FUZZY_KEY,
	OPERATOR_KEY,
	PICKUP_POINT_KEY,
	SHIPPING_KEY,
	DELIVERY_OPTIONS_KEY,
	IN_STOCK_KEY,
]);

export type IntelligentSearchSort =
	| 'price:desc'
	| 'price:asc'
	| 'orders:desc'
	| 'name:desc'
	| 'name:asc'
	| 'release:desc'
	| 'discount:desc'
	| 'score_desc'
	| '';

export type IntelligentSearchSelectedFacet = {
	key: string;
	value: string;
};

export type IntelligentSearchFacetsRequest = {
	query?: string;
	page?: number;
	count?: number;
	sort?: IntelligentSearchSort;
	selectedFacets?: IntelligentSearchSelectedFacet[];
};

const getSalesChannel = (): string | null => {
	try {
		const channel = JSON.parse(session.channel) as { salesChannel?: number | string };

		return channel.salesChannel != null ? String(channel.salesChannel) : null;
	} catch {
		return null;
	}
};

const addDefaultFacets = (facets: IntelligentSearchSelectedFacet[]) => {
	const withDefaultFacets = facets.filter(({ key }) => !EXTRA_FACETS_KEYS.has(key));

	const shippingFacet =
		facets.find(({ key, value }) => key === SHIPPING_KEY && value !== 'all-delivery-methods') ?? null;

	const deliveryOptionsFacet =
		facets.find(({ key, value }) => key === DELIVERY_OPTIONS_KEY && value !== 'all-delivery-options') ?? null;

	const policyFacet = facets.find(({ key }) => key === POLICY_KEY) ?? null;
	const salesChannel = getSalesChannel();
	const resolvedPolicyFacet =
		policyFacet ??
		(salesChannel
			? {
					key: POLICY_KEY,
					value: salesChannel,
				}
			: null);

	if (shippingFacet !== null) {
		withDefaultFacets.push(shippingFacet);
	}

	if (deliveryOptionsFacet !== null) {
		withDefaultFacets.push(deliveryOptionsFacet);
	}

	if (resolvedPolicyFacet !== null) {
		withDefaultFacets.push(resolvedPolicyFacet);
	}

	const regionFacet = facets.find(({ key }) => key === REGION_KEY) ?? null;

	if (regionFacet !== null) {
		withDefaultFacets.push(regionFacet);
	}

	return withDefaultFacets;
};

const addSearchParamsFacets = (facets: IntelligentSearchSelectedFacet[], params: URLSearchParams) => {
	const fuzzyFacet = facets.find(({ key }) => key === FUZZY_KEY) ?? null;
	const operatorFacet = facets.find(({ key }) => key === OPERATOR_KEY) ?? null;
	const pickupPointFacet = facets.find(({ key }) => key === PICKUP_POINT_KEY) ?? null;

	if (fuzzyFacet && (fuzzyFacet.value === '0' || fuzzyFacet.value === '1' || fuzzyFacet.value === 'auto')) {
		params.append(FUZZY_KEY, fuzzyFacet.value);
	}

	if (operatorFacet && (operatorFacet.value === 'and' || operatorFacet.value === 'or')) {
		params.append(OPERATOR_KEY, operatorFacet.value);
	}

	if (pickupPointFacet) {
		params.append(PICKUP_POINT_KEY, pickupPointFacet.value);
	}
};

export class VtexIntelligentSearchHttpClient {
	private readonly baseUrl = `${BASE_URL}/api/io/_v/api/intelligent-search`;

	private getHeaders(): HeadersInit {
		const forwardedHost = new URL(storeUrl).host;

		return {
			Accept: 'application/json',
			'Content-Type': 'application/json',
			'X-FORWARDED-HOST': forwardedHost,
		};
	}

	async getFacets({
		query = '',
		page = 0,
		count = 1,
		sort = '',
		selectedFacets = [],
	}: IntelligentSearchFacetsRequest): Promise<IntelligentSearchFacetsResult> {
		const params = new URLSearchParams({
			page: String(page + 1),
			count: count !== 0 ? String(count) : '1',
			query,
			sort: sort === 'score_desc' ? '' : sort,
			locale: session.locale,
		});

		addSearchParamsFacets(selectedFacets, params);

		const inStockFacet = selectedFacets.find(({ key }) => key === IN_STOCK_KEY);
		const hideUnavailableItems = inStockFacet ? inStockFacet.value : String(api.hideUnavailableItems ?? true);

		params.append('hideUnavailableItems', hideUnavailableItems);

		const pathname = addDefaultFacets(selectedFacets)
			.map(({ key, value }) => `${key}/${value}`)
			.join('/');

		const url = `${this.baseUrl}/facets/${pathname}?${params.toString()}`;
		const response = await fetchWithTimeout(url, { headers: this.getHeaders() });

		if (!response.ok) {
			const body = await response.text();
			throw new Error(`Intelligent Search facets request failed (${response.status}): ${body}`);
		}

		return response.json() as Promise<IntelligentSearchFacetsResult>;
	}
}
