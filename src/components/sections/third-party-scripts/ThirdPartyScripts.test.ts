import { describe, expect, test } from 'bun:test';

import { GTM_FALLBACK_AFTER_LOAD_MS, gtmDelayedLoaderScript } from './ThirdPartyScripts';

type Listener = () => void;

/** Roda o script inline contra um window/document falsos e devolve os controles do teste. */
function runLoader(readyState: 'loading' | 'complete' = 'loading', search = '') {
	const listeners = new Map<string, Set<Listener>>();
	const timers = new Map<number, { callback: Listener; ms: number }>();
	const injected: string[] = [];
	let nextTimer = 1;

	const setTimer = (callback: Listener, ms = 0) => {
		const id = nextTimer++;
		timers.set(id, { callback, ms });
		return id;
	};

	const w: Record<string, unknown> = {
		location: { search },
		addEventListener: (event: string, listener: Listener) => {
			if (!listeners.has(event)) listeners.set(event, new Set());
			listeners.get(event)!.add(listener);
		},
		removeEventListener: (event: string, listener: Listener) => listeners.get(event)?.delete(listener),
		requestIdleCallback: (callback: Listener) => setTimer(callback),
	};
	const d = {
		readyState,
		head: { appendChild: (script: { src: string }) => injected.push(script.src) },
		createElement: () => ({ async: false, src: '' }),
	};

	// eslint-disable-next-line @typescript-eslint/no-implied-eval
	new Function('window', 'document', 'setTimeout', 'clearTimeout', gtmDelayedLoaderScript('GTM-TEST123'))(
		w,
		d,
		setTimer,
		(id: number) => timers.delete(id),
	);

	const fire = (event: string) => Array.from(listeners.get(event) ?? []).forEach((listener) => listener());
	/** Roda só os timers com o atraso dado (ex.: o fallback de 8 s ou o idle, que é 0). */
	const runTimers = (ms: number) => {
		for (const [id, timer] of Array.from(timers.entries())) {
			if (timer.ms === ms) {
				timers.delete(id);
				timer.callback();
			}
		}
	};

	return { w, fire, runTimers, injected, timerDelays: () => Array.from(timers.values()).map((t) => t.ms) };
}

describe('gtmDelayedLoaderScript', () => {
	test('queues dataLayer on parse and requests nothing before an interaction or the fallback', () => {
		const { w, injected, timerDelays } = runLoader();
		expect(w.dataLayer).toEqual([expect.objectContaining({ event: 'gtm.js' })]);
		expect(injected).toEqual([]);
		expect(timerDelays()).toEqual([]); // the fallback only starts at `load`
	});

	test('a real interaction loads gtm.js in idle and marks the interaction flag', () => {
		const { w, fire, runTimers, injected } = runLoader();
		fire('pointerdown');
		expect(w.__torraInteracted).toBe(1);
		runTimers(0);
		expect(injected).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-TEST123']);
	});

	test('without interaction, gtm.js loads 8 s after load without marking an interaction', () => {
		const { w, fire, runTimers, injected, timerDelays } = runLoader();
		fire('load');
		expect(timerDelays()).toEqual([GTM_FALLBACK_AFTER_LOAD_MS]);
		runTimers(GTM_FALLBACK_AFTER_LOAD_MS);
		runTimers(0);
		expect(injected).toHaveLength(1);
		// autoplay/chat (onFirstInteraction) keep waiting for a real interaction
		expect(w.__torraInteracted).toBeUndefined();
	});

	test('a page that is already loaded schedules the fallback immediately', () => {
		const { timerDelays } = runLoader('complete');
		expect(timerDelays()).toEqual([GTM_FALLBACK_AFTER_LOAD_MS]);
	});

	test('interaction and fallback together inject gtm.js only once', () => {
		const { fire, runTimers, injected } = runLoader();
		fire('scroll');
		fire('load');
		runTimers(GTM_FALLBACK_AFTER_LOAD_MS);
		runTimers(0);
		fire('touchstart');
		runTimers(0);
		expect(injected).toHaveLength(1);
	});

	test('loads gtm.js right away when the landing URL carries campaign params', () => {
		for (const search of ['?utm_source=meta&utm_medium=cpc', '?gclid=abc', '?q=1&fbclid=x']) {
			const { injected, timerDelays } = runLoader('loading', search);
			expect(injected).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-TEST123']);
			expect(timerDelays()).toEqual([]); // no idle wait, no 8 s fallback
		}

		const organic = runLoader('loading', '?q=camiseta');
		expect(organic.injected).toEqual([]);
	});

	test('a campaign entry still marks the interaction flag only on a real interaction, and never re-injects', () => {
		const { w, fire, runTimers, injected } = runLoader('loading', '?utm_source=google');
		expect(w.__torraInteracted).toBeUndefined();
		fire('pointerdown');
		expect(w.__torraInteracted).toBe(1);
		fire('load');
		runTimers(GTM_FALLBACK_AFTER_LOAD_MS);
		runTimers(0);
		expect(injected).toHaveLength(1);
	});
});
