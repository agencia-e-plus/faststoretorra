import { fetchWithTimeout } from './fetchWithTimeout';

interface PostData extends Record<string, unknown> {}

interface MethodBaseProps {
	url: string;
	options?: RequestInit;
}

interface GETProps extends MethodBaseProps {}

interface POSTProps<D extends PostData> extends MethodBaseProps {
	data?: D;
}

export class HttpClient {
	constructor(
		private readonly baseUrl?: string,
		private readonly defaultHeaders?: Record<string, string>,
	) {}

	async get<T>({ url, options }: GETProps): Promise<T> {
		return this.exec<T>({ url, options });
	}

	async post<T, D extends PostData = PostData>({ url, data, options }: POSTProps<D>): Promise<T> {
		return this.exec<T>({ url, options: { ...options, method: 'POST', body: JSON.stringify(data) } });
	}

	private async exec<T>({ url, options }: { url: string; options?: RequestInit }): Promise<T> {
		const finalUrl = `${this.baseUrl}${url}`;

		try {
			const response = await fetchWithTimeout(finalUrl, {
				...options,
				headers: { ...this.defaultHeaders, ...options?.headers },
			});
			return response.json() as T;
		} catch (error) {
			throw new Error(`Failed to execute request to ${url}: ${error}`);
		}
	}
}
