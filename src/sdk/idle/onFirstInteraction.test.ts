import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
const timers = new Map<number, Listener>();
let nextTimer = 1;

const fakeWindow = {
	addEventListener: (event: string, listener: Listener) => {
		if (!listeners.has(event)) listeners.set(event, new Set());
		listeners.get(event)!.add(listener);
	},
	removeEventListener: (event: string, listener: Listener) => listeners.get(event)?.delete(listener),
	setTimeout: (callback: Listener) => {
		const id = nextTimer++;
		timers.set(id, callback);
		return id;
	},
	clearTimeout: (id: number) => timers.delete(id),
	requestIdleCallback: (callback: Listener) => fakeWindow.setTimeout(callback),
	cancelIdleCallback: (id: number) => fakeWindow.clearTimeout(id),
} as unknown as Window & typeof globalThis;

const fire = (event: string) => Array.from(listeners.get(event) ?? []).forEach((listener) => listener());

/** Roda timers pendentes (fallback de 60 s, delay e idle caem todos no mesmo mapa). */
const flushTimers = () => {
	const pending = Array.from(timers.entries());
	timers.clear();
	pending.forEach(([, callback]) => callback());
};

let mod: typeof import('./onFirstInteraction');

beforeEach(async () => {
	listeners.clear();
	timers.clear();
	(globalThis as { window?: unknown }).window = fakeWindow;
	delete (fakeWindow as Window).__torraInteracted;
	mod = await import(`./onFirstInteraction?t=${Date.now()}${Math.random()}`);
});

afterEach(() => {
	delete (globalThis as { window?: unknown }).window;
});

describe('onFirstInteraction', () => {
	test('falls back to the 60 s timeout when nobody interacts', () => {
		let calls = 0;
		mod.onFirstInteraction(() => calls++);
		expect(calls).toBe(0);

		flushTimers(); // fallback de 60 s
		flushTimers(); // delay
		flushTimers(); // idle
		expect(calls).toBe(1);
	});

	test('runs after a scroll and only once', () => {
		let calls = 0;
		mod.onFirstInteraction(() => calls++);
		expect(calls).toBe(0);

		fire('scroll');
		flushTimers(); // delay 0 → setTimeout
		flushTimers();
		expect(calls).toBe(1);

		fire('scroll');
		flushTimers();
		flushTimers();
		expect(calls).toBe(1);
		expect(fakeWindow.__torraInteracted).toBe(1);
	});

	test('runs right away when the inline GTM loader already saw an interaction', () => {
		fakeWindow.__torraInteracted = 1;
		let calls = 0;
		mod.onFirstInteraction(() => calls++);
		expect(listeners.get('scroll')?.size ?? 0).toBe(0);

		flushTimers();
		flushTimers();
		expect(calls).toBe(1);
	});

	test('cancel prevents a pending callback', () => {
		let calls = 0;
		const cancel = mod.onFirstInteraction(() => calls++);
		cancel();

		fire('pointerdown');
		flushTimers();
		flushTimers();
		expect(calls).toBe(0);
	});
});
