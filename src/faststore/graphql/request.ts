import cachedOperations from '../../../api/cached-operations.json';

export type RequestOptions = {
	fetchOptions?: RequestInit;
	doNotRun?: boolean;
};

export type Operation = {
	__meta__?: {
		operationName?: string;
		operationHash?: string;
	};
};

type GraphQLResponse<Data> = {
	data?: Data;
	errors?: Array<{ message?: string; status?: number }>;
};

export async function request<Data, Variables>(
	operation: Operation,
	variables: Variables,
	options?: RequestOptions,
): Promise<Data> {
	const meta = operation.__meta__ ?? {};
	const operationName = meta.operationName ?? 'UnknownOperation';
	const operationHash = meta.operationHash ?? '';
	const method =
		options?.fetchOptions?.method?.toUpperCase() ?? (cachedOperations.includes(operationName) ? 'GET' : 'POST');
	const params = new URLSearchParams({ operationName, operationHash });
	if (method === 'GET') params.set('variables', JSON.stringify(variables));
	const response = await fetch(`/api/graphql?${params.toString()}`, {
		...options?.fetchOptions,
		method,
		body: method === 'POST' ? JSON.stringify({ operationName, operationHash, variables }) : undefined,
		headers: { 'Content-Type': 'application/json', ...options?.fetchOptions?.headers },
	});

	const payload = (await response.json()) as GraphQLResponse<Data>;
	if (!response.ok || payload.errors?.length) {
		throw payload.errors?.[0] ?? new Error(response.statusText);
	}
	return payload.data as Data;
}
