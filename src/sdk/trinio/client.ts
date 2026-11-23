import { sessionStore_unstable as sessionStore } from '@faststore/core/experimental';

import { trackAddPaymentInfo, trackAddShippingInfo, trackBeginCheckout } from './analytics';
import { loadTrinioSdk } from './assets';
import { TRINIO_CONFIG } from './config';
import { applyDeviceMarketingTag } from './marketingTags';
import type { TrinioApp } from './types';

let app: TrinioApp | null = null;
let initialization: Promise<TrinioApp | null> | null = null;

const redirectToFallback = (href: string = TRINIO_CONFIG.fallbackHref) => {
	window.location.assign(href);
};

export const initTrinioCheckout = () => {
	if (typeof document === 'undefined') return Promise.resolve(null);
	if (app) return Promise.resolve(app);
	if (initialization) return initialization;

	initialization = (async () => {
		try {
			const sdk = await loadTrinioSdk(TRINIO_CONFIG.cssHref, TRINIO_CONFIG.scriptHref);
			const vtex = window.vtex;
			const checkout = sdk.createCheckout(TRINIO_CONFIG.merchantId, {
				vtexAccountName: vtex?.accountName ?? TRINIO_CONFIG.vtexAccountName,
				vtexEndpointAPI: vtex?.endpointAPI ?? TRINIO_CONFIG.vtexEndpointAPI,
				vtexPublicEndpoint: vtex?.renderRuntime?.publicEndpoint ?? TRINIO_CONFIG.vtexPublicEndpoint,
				vtexWorkspace: vtex?.renderRuntime?.workspace ?? TRINIO_CONFIG.vtexWorkspace,
				onErrorFallback: (error) => {
					console.error('[Trinio] Checkout error:', error);
					redirectToFallback();
				},
				trackBeginCheckout,
				trackAddShippingInfo,
				trackAddPaymentInfo,
			});

			app = await checkout.startApp();
			console.info('[Trinio] Checkout initialized:', {
				enabled: app.enabled,
				error: 'error' in app ? app.error : undefined,
			});
			return app;
		} catch (error) {
			console.error('[Trinio] Initialization error:', error);
			initialization = null;
			return null;
		}
	})();

	return initialization;
};

export const openTrinioCheckout = async (
	orderFormId: string,
	fallbackHref: string = TRINIO_CONFIG.fallbackHref,
	entryPoint = 'minicart',
) => {
	if (orderFormId) {
		try {
			await applyDeviceMarketingTag(orderFormId, sessionStore.read()?.marketingData);
		} catch (error) {
			console.warn('[Trinio] Could not set device marketingTag:', error);
		}
	}

	try {
		const checkoutApp = app ?? (await initTrinioCheckout());

		if (!checkoutApp) {
			console.warn('[Trinio] Native checkout fallback: initialization unavailable');
			redirectToFallback(fallbackHref);
			return;
		}

		if (!checkoutApp.enabled) {
			console.warn('[Trinio] Native checkout fallback: app disabled', {
				error: checkoutApp.error,
			});
			redirectToFallback(fallbackHref);
			return;
		}

		if (!orderFormId) {
			console.warn('[Trinio] Native checkout fallback: missing orderFormId');
			redirectToFallback(fallbackHref);
			return;
		}

		const result = await checkoutApp.open({ orderFormId, entryPoint });
		if (result.error) {
			console.error('[Trinio] Native checkout fallback: open error', result.error);
			redirectToFallback(fallbackHref);
		}
	} catch (error) {
		console.error('[Trinio] Checkout open error:', error);
		redirectToFallback(fallbackHref);
	}
};
