import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { releaseClient, releaseHeld, resetReleaseGate } from '../../src/server/deco-cms';
import type { DecoRuntime } from '../../src/server/deco-runtime';
import { releaseFromBlocks, serveDelivery, type Delivery } from './delivery-fixture';

// A process that holds no index (a CDN outage, a site with nothing published) must not fetch
// `latest.json` again on every content call: the gate answers the failure from memory, backing off.
const DELIVERY_ORIGIN = Symbol.for('decocms.blocks.test.deliveryOrigin');
const SITE = 'gate-test-site';

let delivery: Delivery;
let down = true;
const runtime = require('../../src/server/vendor/deco-cms.cjs') as DecoRuntime;
// Only this site's: another test file's SDK instance may re-check its own index here in the background.
const latestReads = () => delivery.requests.filter((request) => request === `/sites/${SITE}/latest.json`).length;

beforeAll(async () => {
	delivery = serveDelivery(await releaseFromBlocks(), {
		site: SITE,
		fail: (pathname) => (down && pathname.endsWith('/latest.json') ? 503 : undefined),
	});
	(globalThis as Record<symbol, unknown>)[DELIVERY_ORIGIN] = delivery.origin;
	resetReleaseGate();
});

afterAll(() => {
	delivery?.stop();
	delete (globalThis as Record<symbol, unknown>)[DELIVERY_ORIGIN];
	resetReleaseGate();
});

describe('the release gate (src/server/deco-cms.ts)', () => {
	test('an outage costs one index read per backoff step, not one per call', async () => {
		const cms = runtime.createCMS({ blocks: {}, site: SITE, telemetry: false });
		const calls = await Promise.all(Array.from({ length: 5 }, () => releaseHeld(cms)));
		expect(calls).toEqual([false, false, false, false, false]);
		// One read, plus at most the SDK's own first check of a new instance (once per `interval`).
		await Bun.sleep(50);
		const first = latestReads();
		expect(first).toBeGreaterThanOrEqual(1);
		expect(first).toBeLessThanOrEqual(2);
		for (let i = 0; i < 5; i++) await expect(releaseClient(cms)).rejects.toThrow();
		expect(latestReads()).toBe(first);
		// After the first pause (1 s) the next call reads again, once.
		await Bun.sleep(1_100);
		expect(await releaseHeld(cms)).toBe(false);
		expect(await releaseHeld(cms)).toBe(false);
		expect(latestReads()).toBe(first + 1);
		// The CDN is back: after the next pause (2 s) the index is held, and from then on read from memory.
		down = false;
		await Bun.sleep(2_100);
		expect(await releaseHeld(cms)).toBe(true);
		const held = latestReads();
		for (let i = 0; i < 5; i++) await (await releaseClient(cms)).revision();
		expect(latestReads()).toBe(held);
	}, 10_000);

	test('a site with no published release says so', async () => {
		down = false;
		resetReleaseGate();
		const cms = runtime.createCMS({ blocks: {}, site: 'never-published-site', telemetry: false });
		await expect(releaseClient(cms)).rejects.toThrow(/has no published release/);
		resetReleaseGate();
	});
});
