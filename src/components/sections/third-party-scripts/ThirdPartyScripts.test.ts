import { describe, expect, test } from 'bun:test';

import { CONSENT_DEFAULTS, GTM_IDLE_TIMEOUT_MS, gtmDelayedLoaderScript } from './ThirdPartyScripts';

type Listener = () => void;

const GTM_URL = 'https://www.googletagmanager.com/gtm.js?id=GTM-TEST123';

/** Roda o script inline contra um window/document falsos e devolve os controles do teste. */
function runLoader(readyState: 'loading' | 'complete' = 'loading', search = '') {
	const listeners = new Map<string, Set<Listener>>();
	const idle: Array<{ callback: Listener; timeout?: number }> = [];
	const injected: string[] = [];

	const w: Record<string, unknown> = {
		location: { search },
		addEventListener: (event: string, listener: Listener) => {
			if (!listeners.has(event)) listeners.set(event, new Set());
			listeners.get(event)!.add(listener);
		},
		removeEventListener: (event: string, listener: Listener) => listeners.get(event)?.delete(listener),
		requestIdleCallback: (callback: Listener, options?: { timeout?: number }) => {
			idle.push({ callback, timeout: options?.timeout });
		},
	};
	const d = {
		readyState,
		head: { appendChild: (script: { src: string }) => injected.push(script.src) },
		createElement: () => ({ async: false, src: '' }),
	};

	// eslint-disable-next-line @typescript-eslint/no-implied-eval
	new Function('window', 'document', 'setTimeout', gtmDelayedLoaderScript('GTM-TEST123'))(w, d, () => 0);

	const fire = (event: string) => Array.from(listeners.get(event) ?? []).forEach((listener) => listener());
	const runIdle = () => idle.splice(0).forEach(({ callback }) => callback());

	return { w, fire, runIdle, injected, idleTimeouts: () => idle.map((entry) => entry.timeout) };
}

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer on parse and requests nothing before load', () => {
		const { w, injected, idleTimeouts } = runLoader();
		expect(w.dataLayer).toHaveLength(2);
		expect((w.dataLayer as unknown[])[1]).toMatchObject({ event: 'gtm.js' });
		expect(injected).toEqual([]);
		expect(idleTimeouts()).toEqual([]);
	});

	test('declares Consent Mode v2 defaults (incl. ad_user_data) before gtm.js, on every path', () => {
		for (const search of ['', '?gclid=abc']) {
			const { w } = runLoader('loading', search);
			const [consent, gtmStart] = w.dataLayer as unknown[];
			expect(Array.from(consent as ArrayLike<unknown>)).toEqual(['consent', 'default', CONSENT_DEFAULTS]);
			expect(CONSENT_DEFAULTS).toEqual({
				ad_storage: 'granted',
				ad_user_data: 'granted',
				ad_personalization: 'granted',
				analytics_storage: 'granted',
			});
			expect(gtmStart).toMatchObject({ event: 'gtm.js' });
		}
	});

	test('loads gtm.js after load + idle (max 1 s) even without any interaction', () => {
		const { w, fire, runIdle, injected, idleTimeouts } = runLoader();
		fire('load');
		expect(idleTimeouts()).toEqual([GTM_IDLE_TIMEOUT_MS]);
		expect(GTM_IDLE_TIMEOUT_MS).toBe(1_000);
		runIdle();
		expect(injected).toEqual([GTM_URL]);
		// autoplay/chat (onFirstInteraction) keep waiting for a real interaction
		expect(w.__torraInteracted).toBeUndefined();
	});

	test('a page that is already loaded schedules the idle injection immediately', () => {
		const { idleTimeouts } = runLoader('complete');
		expect(idleTimeouts()).toEqual([GTM_IDLE_TIMEOUT_MS]);
	});

	test('an interaction before load marks the flag but keeps gtm.js off the critical path until load', () => {
		const { w, fire, injected } = runLoader();
		fire('pointerdown');
		expect(w.__torraInteracted).toBe(1);
		expect(injected).toEqual([]);
		fire('load');
		expect(injected).toEqual([GTM_URL]);
	});

	test('an interaction after load injects gtm.js right away, only once', () => {
		const { w, fire, runIdle, injected } = runLoader();
		fire('load');
		fire('scroll');
		expect(w.__torraInteracted).toBe(1);
		expect(injected).toEqual([GTM_URL]);
		runIdle();
		fire('touchstart');
		expect(injected).toHaveLength(1);
	});

	test('loads gtm.js right away when the landing URL carries campaign params', () => {
		for (const search of ['?utm_source=meta&utm_medium=cpc', '?gclid=abc', '?q=1&fbclid=x']) {
			const { injected } = runLoader('loading', search);
			expect(injected).toEqual([GTM_URL]);
		}

		const organic = runLoader('loading', '?q=camiseta');
		expect(organic.injected).toEqual([]);
	});

	test('a campaign entry still marks the interaction flag only on a real interaction, and never re-injects', () => {
		const { w, fire, runIdle, injected } = runLoader('loading', '?utm_source=google');
		expect(w.__torraInteracted).toBeUndefined();
		fire('pointerdown');
		expect(w.__torraInteracted).toBe(1);
		fire('load');
		runIdle();
		expect(injected).toHaveLength(1);
	});

	test('the inline script no longer carries the old 8 s fallback', () => {
		const script = gtmDelayedLoaderScript('GTM-PGVW3R29');
		expect(script).toContain(`timeout:${GTM_IDLE_TIMEOUT_MS}`);
		expect(script).not.toContain('8000');
	});
});
