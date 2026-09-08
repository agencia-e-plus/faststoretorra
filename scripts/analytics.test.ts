import { afterEach, describe, expect, test } from 'bun:test';
import {
	handleAnalyticsMessage,
	mapAnalyticsEventToDataLayer,
	markGtmReady,
	resetAnalyticsTransportForTests,
} from '../src/sdk/analytics';
import { sendGtmEvent } from '../src/components/sections/third-party-scripts/gtmEvents';
import {
	resetConsentForTests,
	subscribeToConsent,
} from '../src/components/sections/third-party-scripts/useAnalyticsConsent';
import { getSearchCookieDomain } from '../src/sdk/analytics/platform/vtex';

type FakeWindow = {
	dataLayer: Record<string, unknown>[];
	location: { origin: string; href: string; hostname: string };
	addEventListener: (name: string, listener: (event: Event) => void) => void;
	removeEventListener: (name: string, listener: (event: Event) => void) => void;
	dispatchEvent: (event: Event) => boolean;
};

const previousWindow = (globalThis as { window?: unknown }).window;

function installWindow(): FakeWindow {
	const listeners = new Map<string, Set<(event: Event) => void>>();
	const fakeWindow: FakeWindow = {
		dataLayer: [],
		location: { origin: 'https://shop.example', href: 'https://shop.example/current', hostname: 'shop.example' },
		addEventListener(name, listener) {
			const set = listeners.get(name) ?? new Set();
			set.add(listener);
			listeners.set(name, set);
		},
		removeEventListener(name, listener) {
			listeners.get(name)?.delete(listener);
		},
		dispatchEvent(event) {
			listeners.get(event.type)?.forEach((listener) => listener(event));
			return true;
		},
	};
	Object.defineProperty(globalThis, 'window', { configurable: true, value: fakeWindow, writable: true });
	return fakeWindow;
}

function analyticsMessage(window: FakeWindow, origin = window.location.origin, source: unknown = window) {
	return {
		origin,
		source,
		data: {
			name: 'AnalyticsEvent',
			isEcommerceEvent: true,
			params: { name: 'store:add_to_cart', params: { value: 10, items: [{ item_id: 'sku' }] } },
		},
	} as MessageEvent;
}

function grantAnalytics(window: FakeWindow): void {
	subscribeToConsent(() => undefined);
	window.dispatchEvent(new CustomEvent('torra:consent-change', { detail: { analytics: true } }));
}

afterEach(() => {
	resetAnalyticsTransportForTests();
	resetConsentForTests();
	if (previousWindow === undefined) delete (globalThis as { window?: unknown }).window;
	else Object.defineProperty(globalThis, 'window', { configurable: true, value: previousWindow, writable: true });
});

describe('native analytics transport', () => {
	test('maps ecommerce events with an ecommerce clear operation', () => {
		expect(
			mapAnalyticsEventToDataLayer({
				name: 'add_to_cart',
				isEcommerceEvent: true,
				params: { value: 10 },
			}),
		).toEqual([{ ecommerce: null }, { event: 'add_to_cart', ecommerce: { value: 10 } }]);
	});

	test('queues consented events until GTM is ready', () => {
		const window = installWindow();
		grantAnalytics(window);
		const message = analyticsMessage(window);
		handleAnalyticsMessage(message);
		(message.data as { params: { params: { value: number } } }).params.params.value = 99;
		expect(window.dataLayer).toEqual([]);
		markGtmReady();
		expect(window.dataLayer).toEqual([
			{ ecommerce: null },
			{
				event: 'add_to_cart',
				ecommerce: { value: 10, items: [{ item_id: 'sku' }], page_location: 'https://shop.example/current' },
			},
		]);
	});

	test('queues direct GTM events through the same transport', () => {
		const window = installWindow();
		grantAnalytics(window);
		sendGtmEvent('generate_lead', { event_category: 'engagement' });
		expect(window.dataLayer).toEqual([]);
		markGtmReady();
		expect(window.dataLayer).toEqual([
			{ ecommerce: null },
			{
				event: 'generate_lead',
				event_category: 'engagement',
				page_location: 'https://shop.example/current',
			},
		]);
	});

	test('rejects wrong-origin or wrong-source messages', () => {
		const window = installWindow();
		grantAnalytics(window);
		markGtmReady();
		handleAnalyticsMessage(analyticsMessage(window, 'https://other.example'));
		handleAnalyticsMessage(analyticsMessage(window, window.location.origin, {}));
		expect(window.dataLayer).toEqual([]);
	});

	test('drops queued events when consent is revoked', () => {
		const window = installWindow();
		grantAnalytics(window);
		handleAnalyticsMessage(analyticsMessage(window));
		window.dispatchEvent(new CustomEvent('torra:consent-change', { detail: { analytics: false } }));
		markGtmReady();
		expect(window.dataLayer).toEqual([]);
	});

	test('derives a cookie domain only for the configured store host', () => {
		expect(getSearchCookieDomain('www.lojastorra.com.br')).toBe('lojastorra.com.br');
		expect(getSearchCookieDomain('lojastorra.com.br')).toBe('lojastorra.com.br');
		expect(getSearchCookieDomain('sfj-123--torrafaststore.preview.vtex.app')).toBeUndefined();
		expect(getSearchCookieDomain('localhost')).toBeUndefined();
	});
});
