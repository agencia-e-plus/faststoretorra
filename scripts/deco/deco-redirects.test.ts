import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { resetReleaseGate } from '../../src/server/deco-cms';
import type { DecoRuntime } from '../../src/server/deco-runtime';

// src/server/deco-redirects.ts keeps one holder per process: this file swaps in its own (a fake CMS
// whose first read of the rules fails) and puts the other one back.
const HOLDER = Symbol.for('faststore.decoCms.redirects');
const slot = globalThis as unknown as Record<symbol, unknown>;
let saved: unknown;
let redirects: typeof import('../../src/server/deco-redirects');
const runtime = require('../../src/server/vendor/deco-cms.cjs') as DecoRuntime;

let reads = 0;
let failing = true;
const RULES = [{ from: '/lar', to: '/casa', permanent: true }];
const cms = {
	forRelease: () => ({
		revision: async () => 'r1',
		redirects: async () => {
			reads++;
			await Bun.sleep(20);
			return failing
				? ([null, { code: 'LOADER_FAILED', message: 'CDN down', path: [] }] as const)
				: ([RULES, null] as const);
		},
	}),
};

beforeAll(async () => {
	saved = slot[HOLDER];
	delete slot[HOLDER];
	resetReleaseGate();
	redirects = await import('../../src/server/deco-redirects');
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	redirects.installRedirects(cms as any, runtime);
});

afterAll(() => {
	if (saved) slot[HOLDER] = saved;
	else delete slot[HOLDER];
	resetReleaseGate();
});

describe('redirects when the first read fails (src/server/deco-redirects.ts)', () => {
	test('content reads wait for a new read once the pause is over, and then match', async () => {
		await redirects.redirectsLoaded();
		expect(reads).toBe(1);
		expect(redirects.matchRedirect('/lar')).toBeNull();
		// Within the pause after the failure: no new read, nothing to wait for.
		await redirects.redirectsLoaded();
		expect(reads).toBe(1);
		failing = false;
		await Bun.sleep(5_100);
		// The next content read starts a read and waits for it, so FastStore's matcher has the rules.
		await redirects.redirectsLoaded();
		expect(reads).toBe(2);
		expect(redirects.matchRedirect('/lar')).toEqual({ destination: '/casa', permanent: true });
		// Held: resolved at once, nothing read again.
		await redirects.redirectsLoaded();
		expect(reads).toBe(2);
	}, 10_000);
});
