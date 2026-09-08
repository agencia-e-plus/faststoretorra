import { describe, expect, test } from 'bun:test';
import persistedDocuments from '../api/persisted-documents.json';
import { getOperationAST, parse } from 'graphql';
import {
	getRequestHostname,
	hasPrivateSession,
	normalizePreviewCookie,
	parseGraphqlRequest,
} from '../src/server/graphql-http';

const operations = Object.entries(persistedDocuments).map(([operationHash, source]) => {
	const operation = getOperationAST(parse(source));
	return { operationHash, operationName: operation?.name?.value ?? '', type: operation?.operation };
});
const query = operations.find(({ type }) => type === 'query')!;
const mutation = operations.find(({ operationName }) => operationName === 'ValidateCartMutation')!;
const post = (body: unknown) =>
	new Request('https://store.example/api/graphql', {
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});

describe('owned GraphQL transport', () => {
	test('accepts a known persisted query', async () => {
		const result = await parseGraphqlRequest(post({ ...query, variables: { first: 12 } }));
		expect(result.operation.__meta__).toEqual({
			operationName: query.operationName,
			operationHash: query.operationHash,
		});
		expect(result.variables).toEqual({ first: 12 });
	});

	test('rejects unknown hashes and mismatched operation names', async () => {
		await expect(parseGraphqlRequest(post({ ...query, operationHash: 'unknown' }))).rejects.toThrow(
			'Unknown operation',
		);
		await expect(
			parseGraphqlRequest(post({ ...query, operationName: 'NotThePersistedOperation' })),
		).rejects.toThrow('Operation does not match document');
	});

	test('rejects arbitrary queries even when a query string is supplied', async () => {
		await expect(parseGraphqlRequest(post({ query: '{ __schema { types { name } } }' }))).rejects.toThrow(
			'Unknown operation',
		);
	});

	test('allows GET queries but never GET mutations', async () => {
		const url = new URL('https://store.example/api/graphql');
		url.search = new URLSearchParams({
			operationHash: query.operationHash,
			operationName: query.operationName,
		}).toString();
		expect((await parseGraphqlRequest(new Request(url))).variables).toEqual({});
		url.search = new URLSearchParams({
			operationHash: mutation.operationHash,
			operationName: mutation.operationName,
		}).toString();
		await expect(parseGraphqlRequest(new Request(url))).rejects.toThrow('Mutations require POST');
	});

	test('fails malformed JSON and missing required session without hanging', async () => {
		await expect(
			parseGraphqlRequest(new Request('https://store.example/api/graphql', { method: 'POST', body: '{' })),
		).rejects.toThrow('Invalid JSON request');
		await expect(parseGraphqlRequest(post({ ...mutation, variables: {} }))).rejects.toThrow('Session is required');
		await expect(parseGraphqlRequest(post({ ...query, variables: [] }))).rejects.toThrow('Invalid variables');
	});

	test('makes preview cookies host-only without broadening production cookies', () => {
		const cookie = 'VtexIdclientAutCookie=token; Domain=.lojastorra.com.br; Path=/; HttpOnly; Secure';
		expect(normalizePreviewCookie(cookie, 'sfj-123--torrafaststore.preview.vtex.app')).toBe(
			'VtexIdclientAutCookie=token; Path=/; HttpOnly; Secure',
		);
		expect(normalizePreviewCookie(cookie, 'www.lojastorra.com.br')).toBe(cookie);
		expect(normalizePreviewCookie(cookie, 'vtex.app.evil.example')).toBe(cookie);
	});

	test('uses the first forwarded preview authority and preserves cookie attributes', () => {
		const request = new Request('https://internal.webops/api/graphql', {
			headers: { 'x-forwarded-host': 'SFJ-123--torrafaststore.preview.VTEX.APP:443, internal.webops' },
		});
		const cookie =
			'checkout.vtex.com=__ofid=opaque; Domain=.torrafaststore.vtexcommercestable.com.br; Path=/; HttpOnly; Secure; SameSite=None';
		expect(getRequestHostname(request)).toBe('sfj-123--torrafaststore.preview.vtex.app');
		expect(normalizePreviewCookie(cookie, getRequestHostname(request))).toBe(
			'checkout.vtex.com=__ofid=opaque; Path=/; HttpOnly; Secure; SameSite=None',
		);
	});

	test('falls back to Host and strips only the port', () => {
		const request = new Request('https://internal.webops/api/graphql', {
			headers: { host: 'LOCALHOST:3000' },
		});
		expect(getRequestHostname(request)).toBe('localhost');
		expect(
			normalizePreviewCookie(
				'checkout.vtex.com=__ofid=opaque; Domain=.store.example; Path=/',
				getRequestHostname(request),
			),
		).toBe('checkout.vtex.com=__ofid=opaque; Path=/');
	});

	test('rejects malformed forwarded authorities and lookalike hosts', () => {
		const fallback = new Request('https://internal.webops/api/graphql', {
			headers: { 'x-forwarded-host': 'https://evil.example/path', host: 'www.lojastorra.com.br:443' },
		});
		expect(getRequestHostname(fallback)).toBe('www.lojastorra.com.br');

		const lookalike = new Request('https://internal.webops/api/graphql', {
			headers: { 'x-forwarded-host': 'vtex.app.evil.example' },
		});
		const cookie = 'checkout.vtex.com=__ofid=opaque; Domain=.torrafaststore.vtexcommercestable.com.br; Path=/';
		expect(getRequestHostname(lookalike)).toBe('vtex.app.evil.example');
		expect(normalizePreviewCookie(cookie, getRequestHostname(lookalike))).toBe(cookie);
	});

	test('rejects credentials, malformed ports, and backslash authorities', () => {
		for (const authority of ['user@evil.example', 'evil.example:not-a-port', 'evil.example\\path']) {
			const request = new Request('https://internal.webops/api/graphql', {
				headers: { 'x-forwarded-host': authority, host: 'www.lojastorra.com.br:443' },
			});
			expect(getRequestHostname(request)).toBe('www.lojastorra.com.br');
		}
	});

	test('falls back to the request URL when no authority header is available', () => {
		expect(getRequestHostname(new Request('https://fallback.example/api/graphql'))).toBe('fallback.example');
	});

	test('preserves production-domain cookies when the forwarded host is production', () => {
		const request = new Request('http://localhost/api/graphql', {
			headers: { 'x-forwarded-host': 'WWW.LOJASTORRA.COM.BR:443' },
		});
		const cookie =
			'checkout.vtex.com=__ofid=opaque; Domain=.torrafaststore.vtexcommercestable.com.br; Path=/; HttpOnly; Secure; SameSite=Strict';
		expect(getRequestHostname(request)).toBe('www.lojastorra.com.br');
		expect(normalizePreviewCookie(cookie, getRequestHostname(request))).toBe(cookie);
	});

	test('treats authorization and shopper cookies as private', () => {
		expect(hasPrivateSession(new Request('https://store.example'))).toBe(false);
		expect(
			hasPrivateSession(new Request('https://store.example', { headers: { cookie: 'vtex_session=opaque' } })),
		).toBe(true);
		expect(
			hasPrivateSession(new Request('https://store.example', { headers: { authorization: 'Bearer opaque' } })),
		).toBe(true);
	});
});
