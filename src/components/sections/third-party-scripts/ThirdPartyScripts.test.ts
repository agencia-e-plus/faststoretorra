import { describe, expect, test } from 'bun:test';

import { gtmDelayedLoaderScript } from './ThirdPartyScripts';

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer and defers gtm.js until the first interaction', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain('dataLayer');
		expect(script).toContain("googletagmanager.com/gtm.js?id='+i");
		expect(script).toContain('GTM-PGVW3R29');
		expect(script).toContain('requestIdleCallback');
		expect(script).toContain('"scroll"');
		expect(script).toContain('"touchstart"');
		expect(script).toContain('setTimeout(go,60000)');
		expect(script).toContain('w.__torraInteracted=1');
		expect(script).not.toContain("addEventListener('load'");
	});
});
