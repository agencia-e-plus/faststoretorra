import { getOperationAST, parse } from 'graphql';
import persistedDocuments from '../../api/persisted-documents.json';

const documents = persistedDocuments as Record<string, string>;
const MAX_REQUEST_BYTES = 1_048_576;

export class GraphqlRequestError extends Error {
	constructor(
		message: string,
		readonly status = 400,
	) {
		super(message);
	}
}

export async function parseGraphqlRequest(request: Request) {
	const url = new URL(request.url);
	let body: Record<string, unknown>;
	try {
		if (request.method === 'GET') {
			body = {
				operationName: url.searchParams.get('operationName'),
				operationHash: url.searchParams.get('operationHash'),
				variables: JSON.parse(url.searchParams.get('variables') ?? '{}'),
			};
		} else {
			if (Number(request.headers.get('content-length') ?? 0) > MAX_REQUEST_BYTES) {
				throw new GraphqlRequestError('Request too large', 413);
			}
			const raw = await request.text();
			if (new TextEncoder().encode(raw).byteLength > MAX_REQUEST_BYTES) {
				throw new GraphqlRequestError('Request too large', 413);
			}
			body = JSON.parse(raw);
		}
	} catch (error) {
		if (error instanceof GraphqlRequestError) throw error;
		throw new GraphqlRequestError('Invalid JSON request');
	}
	if (!body || typeof body !== 'object' || Array.isArray(body)) throw new GraphqlRequestError('Invalid request');
	const { operationName, operationHash } = body;
	if (
		typeof operationName !== 'string' ||
		typeof operationHash !== 'string' ||
		!Object.hasOwn(documents, operationHash)
	)
		throw new GraphqlRequestError('Unknown operation');
	const definition = getOperationAST(parse(documents[operationHash]), operationName);
	if (!definition) throw new GraphqlRequestError('Operation does not match document');
	if (request.method === 'GET' && definition.operation !== 'query') {
		throw new GraphqlRequestError('Mutations require POST', 405);
	}
	const variables = body.variables ?? {};
	if (typeof variables !== 'object' || Array.isArray(variables)) throw new GraphqlRequestError('Invalid variables');
	if (
		(operationName === 'ValidateSession' || operationName === 'ValidateCartMutation') &&
		!(variables as Record<string, unknown>).session
	)
		throw new GraphqlRequestError('Session is required');
	return {
		operation: { __meta__: { operationName, operationHash } },
		variables: variables as Record<string, unknown>,
	};
}

export function normalizePreviewCookie(setCookie: string, hostname: string): string {
	const host = hostname.toLowerCase();
	if (!(host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.vtex.app'))) return setCookie;
	return setCookie.replace(/;\s*domain=[^;]+/i, '');
}

function parseRequestHostname(authority: string | null | undefined): string | null {
	const value = authority?.trim();
	if (!value || /[\u0000-\u0020\u007f\\/?#@]/.test(value)) return null;
	try {
		const parsed = new URL(`http://${value}`);
		if (parsed.pathname !== '/' || parsed.search || parsed.hash || parsed.username || parsed.password) return null;
		return parsed.hostname.toLowerCase();
	} catch {
		return null;
	}
}

export function getRequestHostname(request: Request): string {
	const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0];
	return (
		parseRequestHostname(forwardedHost) ??
		parseRequestHostname(request.headers.get('host')) ??
		new URL(request.url).hostname.toLowerCase()
	);
}

export function hasPrivateSession(request: Request): boolean {
	return Boolean(request.headers.get('authorization') || request.headers.get('cookie'));
}
