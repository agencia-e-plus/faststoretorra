import { describe, expect, test } from 'bun:test';

import { gtmDelayedLoaderScript } from './ThirdPartyScripts';

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer and defers gtm.js until load/idle', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain('dataLayer');
		expect(script).toContain("googletagmanager.com/gtm.js?id='+i");
		expect(script).toContain('GTM-PGVW3R29');
		expect(script).toContain('requestIdleCallback');
		expect(script).toContain("addEventListener('load'");
	});
});
