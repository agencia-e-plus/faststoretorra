import { describe, expect, test } from 'bun:test';

import { gtmDelayedLoaderScript } from './ThirdPartyScripts';

describe('gtmDelayedLoaderScript', () => {
<<<<<<< HEAD
	test('queues dataLayer and defers gtm.js until first interaction or load + delay', () => {
=======
	test('queues dataLayer and defers gtm.js until first interaction or 8s after load', () => {
>>>>>>> origin/main
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain('dataLayer');
		expect(script).toContain("googletagmanager.com/gtm.js?id='+i");
		expect(script).toContain('GTM-PGVW3R29');
		expect(script).toContain('requestIdleCallback');
		expect(script).toContain("addEventListener('load'");
		expect(script).toContain('pointerdown');
<<<<<<< HEAD
		expect(script).toContain('setTimeout');
=======
		expect(script).toContain('setTimeout(go,8000)');
>>>>>>> origin/main
	});
});
