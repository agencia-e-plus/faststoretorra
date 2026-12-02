import { describe, expect, test } from 'bun:test';

import { gtmDelayedLoaderScript } from './ThirdPartyScripts';

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer and loads gtm.js after load + idle (or first interaction)', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain('dataLayer');
		expect(script).toContain("googletagmanager.com/gtm.js?id='+i");
		expect(script).toContain('GTM-PGVW3R29');
		expect(script).toContain('requestIdleCallback');
		expect(script).toContain("addEventListener('load'");
		expect(script).toContain('pointerdown');
		expect(script).toContain('timeout:1000');
		expect(script).not.toContain('8000');
	});

	test('declares Consent Mode v2 defaults (incl. ad_user_data) before gtm.js', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		const w = {
			location: { search: '?gclid=abc' },
			dataLayer: undefined as unknown[] | undefined,
			addEventListener: () => {},
			removeEventListener: () => {},
		};
		const d = { readyState: 'loading', createElement: () => ({}), head: { appendChild: () => {} } };
		new Function('window', 'document', 'setTimeout', script)(w, d, () => {});
		const [consent, gtmStart] = w.dataLayer as unknown[];
		expect(Array.from(consent as ArrayLike<unknown>)).toEqual([
			'consent',
			'default',
			{ ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' },
		]);
		expect(gtmStart).toMatchObject({ event: 'gtm.js' });
	});

	test('loads gtm.js after load even without any user interaction', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		const injected: string[] = [];
		const handlers: Record<string, () => void> = {};
		let idleCb: (() => void) | undefined;
		const w = {
			location: { search: '' },
			dataLayer: undefined as unknown[] | undefined,
			addEventListener: (name: string, fn: () => void) => {
				handlers[name] = fn;
			},
			removeEventListener: () => {},
			requestIdleCallback: (fn: () => void) => {
				idleCb = fn;
			},
		};
		const d = {
			readyState: 'loading',
			createElement: () => ({}) as { src?: string },
			head: { appendChild: (s: { src: string }) => injected.push(s.src) },
		};
		new Function('window', 'document', 'setTimeout', script)(w, d, () => {});
		expect(injected).toEqual([]);
		handlers.load();
		idleCb?.();
		expect(injected).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-PGVW3R29']);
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
