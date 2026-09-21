import { BASE_URL } from '../../constants';
import { HttpClient } from '../index';
import { fetchWithTimeout } from '../fetchWithTimeout';

export type MasterDataMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface MasterDataFetchConfig {
	method?: MasterDataMethod;
	data?: unknown;
	/** Paginação do endpoint search: header REST-Range `resources={from}-{to}`. */
	restRange?: { from: number; to: number };
}

function getMasterDataHeaders(): Record<string, string> {
	const appKey = process.env.VTEX_APP_KEY;
	const appToken = process.env.VTEX_APP_TOKEN;

	if (!appKey || !appToken) {
		throw new Error('VTEX_APP_KEY and VTEX_APP_TOKEN must be set to access Master Data v2');
	}

	return {
		Accept: 'application/vnd.vtex.ds.v10+json',
		'Content-Type': 'application/json',
		'X-VTEX-API-AppKey': appKey,
		'X-VTEX-API-AppToken': appToken,
	};
}

export class VtexMasterDataHttpClient extends HttpClient {
	constructor() {
		console.log('BASE_URL', BASE_URL);
		super(BASE_URL, getMasterDataHeaders());
	}

	async fetch<T>(entity: string, path: string, config?: MasterDataFetchConfig): Promise<T | null> {
		const method = config?.method ?? 'GET';
		const url = `/api/dataentities/${entity}${path}`;

		try {
			const headers = getMasterDataHeaders();

			if (config?.restRange) {
				const { from, to } = config.restRange;
				headers['REST-Range'] = `resources=${from}-${to}`;
			}

			const response = await fetchWithTimeout(`${BASE_URL}${url}`, {
				method,
				headers,
				body: config?.data != null ? JSON.stringify(config.data) : undefined,
			});
			console.log('response', response.status);

			if (response.status === 404 || response.status === 204) {
				return null;
			}

			if (!response.ok) {
				const body = await response.text();
				console.log('body', body);
				throw new Error(`Master Data request failed (${response.status}): ${body}`);
			}

			const text = await response.text();
			console.log('text', text);
			return text ? (JSON.parse(text) as T) : null;
		} catch (error) {
			console.log('error', error);
			if (error instanceof Error && error.message.includes('404')) {
				return null;
			}

			throw error;
		}
	}
}
