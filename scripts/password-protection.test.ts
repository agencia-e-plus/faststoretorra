import { afterEach, describe, expect, test } from 'bun:test';
import { exportSPKI, generateKeyPair, SignJWT } from 'jose';
import { NextRequest } from 'next/server';
import {
	COOKIE_NAME,
	PasswordProtectionService,
	resetPasswordProtectionPublicKeyCacheForTests,
} from '../src/server/password-protection-service';

const originalFetch = globalThis.fetch;
const originalNodeEnv = process.env.NODE_ENV;
const originalProtection = process.env.CUSTOM_DOMAINS_PROTECTION_ENABLED;
const environment = process.env as Record<string, string | undefined>;

afterEach(() => {
	globalThis.fetch = originalFetch;
	resetPasswordProtectionPublicKeyCacheForTests();
	if (originalNodeEnv === undefined) delete environment.NODE_ENV;
	else environment.NODE_ENV = originalNodeEnv;
	if (originalProtection === undefined) delete environment.CUSTOM_DOMAINS_PROTECTION_ENABLED;
	else environment.CUSTOM_DOMAINS_PROTECTION_ENABLED = originalProtection;
});

function mockFetch(handler: () => Promise<Response>) {
	globalThis.fetch = Object.assign(handler, { preconnect: originalFetch.preconnect });
}

function request(path: string) {
	return new NextRequest(`https://sfj-123--torrafaststore.preview.vtex.app${path}`, {
		headers: { host: 'sfj-123--torrafaststore.preview.vtex.app' },
	});
}

describe('preserved WebOps protection', () => {
	test('does not call WebOps in development', async () => {
		environment.NODE_ENV = 'development';
		let calls = 0;
		mockFetch(async () => {
			calls += 1;
			throw new Error('Unexpected fetch');
		});
		const { response } = await new PasswordProtectionService().checkStoreProtection(request('/'));
		expect(response.headers.get('x-middleware-next')).toBe('1');
		expect(calls).toBe(0);
	});

	test('redirects protected previews without caching the protection response', async () => {
		environment.NODE_ENV = 'production';
		mockFetch(async () => Response.json({ protected: true, scope: 'DEFAULT_DOMAINS' }));
		const { response } = await new PasswordProtectionService().checkStoreProtection(request('/s?q=camisa'));
		expect(response.status).toBe(307);
		const destination = new URL(response.headers.get('location')!);
		expect(destination.pathname).toBe('/password-protection');
		expect(destination.searchParams.get('returnTo')).toBe('/s?q=camisa');
		expect(response.headers.get('cache-control')).toBe('no-store');
	});

	test('does not let an arbitrary draft parameter bypass protection', async () => {
		environment.NODE_ENV = 'production';
		mockFetch(async () => Response.json({ protected: true, scope: 'ALL_DOMAINS' }));
		const { response } = await new PasswordProtectionService().checkStoreProtection(request('/?__draft=fake'));
		expect(response.status).toBe(307);
	});

	test('keeps the gate closed if WebOps cannot confirm public access', async () => {
		environment.NODE_ENV = 'production';
		mockFetch(async () => {
			throw new Error('Unavailable');
		});
		const { response } = await new PasswordProtectionService().checkStoreProtection(request('/'));
		expect(response.status).toBe(307);
	});

	test('allows a preview whose WebOps status is public', async () => {
		environment.NODE_ENV = 'production';
		mockFetch(async () => Response.json({ protected: false }));
		const { response } = await new PasswordProtectionService().checkStoreProtection(request('/'));
		expect(response.headers.get('x-middleware-next')).toBe('1');
		expect(response.headers.get('location')).toBeNull();
	});

	test('fails closed for malformed or unknown WebOps protection status', async () => {
		environment.NODE_ENV = 'production';
		for (const status of [{}, { protected: true }, { protected: true, scope: 'UNKNOWN' }]) {
			mockFetch(async () => Response.json(status));
			const { response } = await new PasswordProtectionService().checkStoreProtection(request('/'));
			expect(response.status).toBe(307);
		}
	});

	test('rechecks live status after renewal failure', async () => {
		environment.NODE_ENV = 'production';
		const { privateKey, publicKey } = await generateKeyPair('RS256');
		const publicKeyPem = await exportSPKI(publicKey);
		const expiredToken = await new SignJWT({
			storeId: 'torratorra',
			protected: true,
			scope: 'CUSTOM_DOMAINS',
		})
			.setProtectedHeader({ alg: 'RS256' })
			.setExpirationTime(Math.floor(Date.now() / 1000) - 1)
			.sign(privateKey);
		let calls = 0;
		mockFetch(async () => {
			calls += 1;
			if (calls === 1) return Response.json({ publicKey: publicKeyPem });
			if (calls === 2) return Response.json({ valid: false });
			return Response.json({ protected: true, scope: 'DEFAULT_DOMAINS' });
		});
		const protectedRequest = new NextRequest(request('/').url, {
			headers: {
				host: 'sfj-123--torrafaststore.preview.vtex.app',
				cookie: `${COOKIE_NAME}=${expiredToken}`,
			},
		});
		const { response } = await new PasswordProtectionService().checkStoreProtection(protectedRequest);
		expect(response.status).toBe(307);
		expect(calls).toBe(3);
	});
});
