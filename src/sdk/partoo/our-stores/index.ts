import { fetchWithTimeout } from '../../../http-clients/fetchWithTimeout';
import type { OurStore } from './types';

const API_BASE_URL = 'https://api.partoo.co/v2';
const STORES_TO_REMOVE = ['04762-001'];

/** Fresh TTL for the Partoo business list (not per-user distance sorts). */
const CACHE_TTL_MS = Number(process.env.PARTOO_STORES_CACHE_TTL_MS) || 30 * 60 * 1000;

/** Partoo payloads are large (~1.7MB/page); keep above the global 8s default. */
const PARTOO_FETCH_TIMEOUT_MS = Number(process.env.PARTOO_FETCH_TIMEOUT_MS) || 20_000;

interface PartooBusinessResponse {
	businesses: PartooBusiness[];
	page: number;
	max_page: number;
}

interface PartooBusiness {
	id: string;
	name: string;
	city: string;
	address2?: string;
	address_full: string;
	zipcode: string;
	region?: string;
	open_hours: OurStore['open_hours'];
	specific_hours?: OurStore['specific_hours'];
	contacts: OurStore['contacts'];
	lat: number;
	long: number;
	custom_fields?: OurStore['custom_fields'];
	status: string;
}

interface BusinessListCache {
	data: PartooBusiness[];
	fetchedAt: number;
}

let businessListCache: BusinessListCache | null = null;
let businessListInFlight: Promise<PartooBusiness[]> | null = null;

const getApiToken = () => process.env.PARTOO_API_TOKEN ?? 'e816afbdd38aa323fe74cb987f69211c0b5acf9b6a32b28a';

async function makeRequest(url: string): Promise<unknown> {
	const response = await fetchWithTimeout(
		url,
		{
			headers: {
				'x-APIKey': getApiToken(),
			},
		},
		PARTOO_FETCH_TIMEOUT_MS,
	);

	if (!response.ok) {
		throw new Error(`Partoo API request failed: ${response.statusText}`);
	}

	return response.json();
}

function distanceBetweenTwoCoordinates(latA: number, lonA: number, latB: number, lonB: number): number {
	const latARad = (latA * Math.PI) / 180;
	const lonARad = (lonA * Math.PI) / 180;
	const latBRad = (latB * Math.PI) / 180;
	const lonBRad = (lonB * Math.PI) / 180;

	const cosAngle =
		Math.cos(latARad) * Math.cos(latBRad) * Math.cos(lonBRad - lonARad) + Math.sin(latARad) * Math.sin(latBRad);

	const clampedCosAngle = Math.max(-1, Math.min(1, cosAngle));

	return 6372 * Math.acos(clampedCosAngle);
}

function findNeighborhood(customFields?: Array<{ id: number; value?: string }>): string | undefined {
	if (!customFields) return undefined;

	const neighborhoodField = customFields.find((field) => field.id === 1193);
	return neighborhoodField?.value;
}

function mapBusiness(business: PartooBusiness, dist = 0): OurStore {
	return {
		name: business.name,
		city: business.city,
		address2: business.address2,
		address_full: business.address_full,
		zipcode: business.zipcode,
		region: business.region,
		open_hours: business.open_hours,
		specific_hours: business.specific_hours ?? { open: [], close: [] },
		contacts: business.contacts,
		dist,
		lat: business.lat,
		lon: business.long,
		neighborhood: findNeighborhood(business.custom_fields),
		custom_fields: business.custom_fields ?? [],
		status: business.status,
	};
}

async function fetchAllBusinessPages(): Promise<PartooBusiness[]> {
	const firstResponse = (await makeRequest(`${API_BASE_URL}/business/search`)) as PartooBusinessResponse;

	let allBusinesses = [...firstResponse.businesses];

	for (let i = firstResponse.page + 1; i <= firstResponse.max_page; i++) {
		const response = (await makeRequest(`${API_BASE_URL}/business/search?page=${i}`)) as PartooBusinessResponse;
		allBusinesses = [...allBusinesses, ...response.businesses];
	}

	return allBusinesses.filter((business, index, self) => index === self.findIndex((b) => b.id === business.id));
}

/**
 * Shared fetch with single-flight: concurrent cold misses await the same promise.
 */
function fetchAndStoreBusinessList(): Promise<PartooBusiness[]> {
	if (!businessListInFlight) {
		businessListInFlight = fetchAllBusinessPages()
			.then((data) => {
				businessListCache = { data, fetchedAt: Date.now() };
				return data;
			})
			.finally(() => {
				businessListInFlight = null;
			});
	}

	return businessListInFlight;
}

/**
 * In-memory stale-while-revalidate for the Partoo catalog only.
 * Distance sorting stays per-request (never cached by lat/lon).
 */
async function getAllBusinessPages(): Promise<PartooBusiness[]> {
	const now = Date.now();
	const cached = businessListCache;

	if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
		return cached.data;
	}

	if (cached) {
		void fetchAndStoreBusinessList().catch(() => {
			// Keep serving stale data if Partoo refresh fails.
		});
		return cached.data;
	}

	return fetchAndStoreBusinessList();
}

function filterOpenStores(stores: OurStore[]): OurStore[] {
	return stores.filter(({ zipcode, status }) => {
		const normalizedStatus = (status || '').toLowerCase().trim();

		return !STORES_TO_REMOVE.includes(zipcode) && normalizedStatus === 'open';
	});
}

export async function listOurStores(lat?: number, lon?: number): Promise<OurStore[]> {
	const businesses = await getAllBusinessPages();

	let stores: OurStore[];

	if (lat !== undefined && lon !== undefined) {
		stores = businesses
			.map((business) => {
				const dist = distanceBetweenTwoCoordinates(lat, lon, business.lat, business.long);
				return mapBusiness(business, dist);
			})
			.sort((a, b) => a.dist - b.dist);
	} else {
		stores = businesses.map((business) => mapBusiness(business));
	}

	return filterOpenStores(stores);
}
