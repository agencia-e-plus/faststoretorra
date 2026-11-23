import { describe, expect, test } from 'bun:test';

import { gtmDelayedLoaderScript } from './ThirdPartyScripts';

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer and defers gtm.js until first interaction or 8s after load', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain('dataLayer');
		expect(script).toContain("googletagmanager.com/gtm.js?id='+i");
		expect(script).toContain('GTM-PGVW3R29');
		expect(script).toContain('requestIdleCallback');
		expect(script).toContain("addEventListener('load'");
		expect(script).toContain('pointerdown');
		expect(script).toContain('setTimeout(go,8000)');
	});

	test('loads gtm.js right away when the landing URL carries campaign params', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		const run = (search: string) => {
			const injected: string[] = [];
			const listeners: string[] = [];
			const w = {
				location: { search },
				dataLayer: undefined as unknown[] | undefined,
				addEventListener: (name: string) => listeners.push(name),
				removeEventListener: () => {},
			};
			const d = {
				readyState: 'loading',
				createElement: () => ({}) as { src?: string },
				head: { appendChild: (s: { src: string }) => injected.push(s.src) },
			};
			new Function('window', 'document', 'setTimeout', script)(w, d, () => {});
			return { injected, listeners };
		};

		for (const search of ['?utm_source=meta&utm_medium=cpc', '?gclid=abc', '?q=1&fbclid=x']) {
			expect(run(search).injected).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-PGVW3R29']);
		}

		const organic = run('?q=camiseta');
		expect(organic.injected).toEqual([]);
		expect(organic.listeners).toEqual(['load']);
	});
});
