import { trackAddPaymentInfo, trackAddShippingInfo, trackBeginCheckout } from './analytics';
import { loadTrinioSdk } from './assets';
import { TRINIO_CONFIG } from './config';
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
	try {
		const checkoutApp = app ?? (await initTrinioCheckout());

		if (!checkoutApp?.enabled || !orderFormId) {
			redirectToFallback(fallbackHref);
			return;
		}

		const result = await checkoutApp.open({ orderFormId, entryPoint });
		if (result.error) {
			console.error('[Trinio] Checkout open error:', result.error);
			redirectToFallback(fallbackHref);
		}
	} catch (error) {
		console.error('[Trinio] Checkout open error:', error);
		redirectToFallback(fallbackHref);
	}
};
