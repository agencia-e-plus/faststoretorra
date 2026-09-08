import {
	ANALYTICS_EVENT_TYPE,
	STORE_EVENT_PREFIX,
	sendAnalyticsEvent,
	type AnalyticsEvent,
	type Item,
	type UnknownEvent,
} from '@faststore/sdk';
import { useCallback, useEffect } from 'react';
import { StoreBreadcrumbList } from 'src/faststore/api';
import { Product, getProductPricing } from '../vtex/product';
import {
	getAnalyticsConsent,
	subscribeToConsent,
	type ConsentSnapshot,
} from '../../components/sections/third-party-scripts/useAnalyticsConsent';
import storeConfig from '../../../discovery.config';

// Instala o guard que impede a materialização inicial do estado de busca na URL da PLP.
// Ancorado aqui porque o `_app` importa este módulo estaticamente — logo roda ANTES da
// hidratação (e do primeiro write do mount do ProductListing do core), sem o flash. Chamada
// explícita (não import por efeito) para não ser removida por tree-shaking. Ver
// suppressInitialPlpUrl.ts.
import { installSuppressInitialPlpUrl } from '../search/suppressInitialPlpUrl';
// Normaliza `sort` legado da VTEX (`release:desc`) p/ o formato do SDK (`release_desc`) na URL,
// antes da hidratação, senão o `useSearchParams` do template PLP do core re-parseia o `asPath`
// cru e crasha a PLP. Instalado por último p/ ser o wrapper externo de push/replaceState
// (normaliza antes de o guard de PLP inspecionar a URL). Ver normalizeLegacySortParam.ts.
import { installNormalizeLegacySortParam } from '../search/normalizeLegacySortParam';
import { installCaptureLandingSearchParams } from '../search/captureLandingSearchParams';

installCaptureLandingSearchParams();
installSuppressInitialPlpUrl();
installNormalizeLegacySortParam();

type AnalyticsWindow = Window & {
	dataLayer?: Record<string, unknown>[];
	VTEX_METADATA?: { account: string; renderer: string };
	__torraGtmReady?: boolean;
};

type PendingAnalyticsEvent = { event: UnknownEvent; relayToVtex: boolean };

const pendingEvents: PendingAnalyticsEvent[] = [];
let gtmReady = false;

if (typeof window !== 'undefined') {
	const analyticsWindow = window as AnalyticsWindow;
	analyticsWindow.dataLayer ??= [];
	analyticsWindow.VTEX_METADATA = {
		account: storeConfig.api.storeId,
		renderer: 'faststore',
	};
	gtmReady = analyticsWindow.__torraGtmReady === true;
}

export const mapAnalyticsEventToDataLayer = (event: UnknownEvent): Record<string, unknown>[] => {
	const payload = event.isEcommerceEvent
		? ({ event: event.name, ecommerce: event.params } as {
				event: AnalyticsEvent['name'];
				ecommerce: AnalyticsEvent['params'];
			})
		: { event: event.name, ...event.params };
	return [{ ecommerce: null }, payload];
};

const captureEventContext = (event: UnknownEvent): UnknownEvent => {
	if (typeof window === 'undefined') return event;
	const params = event.params as Record<string, unknown>;
	const pageLocation = params.page_location ?? window.location.href ?? window.location.origin;
	const pageTitle = params.page_title ?? (typeof document === 'undefined' ? undefined : document.title);
	return {
		...event,
		params: {
			...params,
			page_location: pageLocation,
			...(pageTitle === undefined ? {} : { page_title: pageTitle }),
		},
	};
};

const emitAnalyticsEvent = (event: UnknownEvent, relayToVtex: boolean): void => {
	if (typeof window === 'undefined' || !getAnalyticsConsent()) return;
	const analyticsWindow = window as AnalyticsWindow;
	const dataLayer = (analyticsWindow.dataLayer ??= []);
	dataLayer.push(...mapAnalyticsEventToDataLayer(event));
	if (relayToVtex) {
		void import('./platform/vtex').then(({ default: sendEvent }) => {
			if (getAnalyticsConsent()) sendEvent(event);
		});
	}
};

const flushPendingEvents = (): void => {
	if (!gtmReady || !getAnalyticsConsent()) return;
	const events = pendingEvents.splice(0);
	events.forEach(({ event, relayToVtex }) => emitAnalyticsEvent(event, relayToVtex));
};

export function markGtmReady(): void {
	if (typeof window === 'undefined') return;
	gtmReady = true;
	(window as AnalyticsWindow).__torraGtmReady = true;
	flushPendingEvents();
}

export function resetAnalyticsTransportForTests(): void {
	pendingEvents.splice(0);
	gtmReady = false;
}

function dispatchAnalyticsEvent(event: UnknownEvent, relayToVtex: boolean): void {
	if (!getAnalyticsConsent()) return;
	const snapshot = captureEventContext(event);
	if (!gtmReady) {
		pendingEvents.push({ event: { ...snapshot, params: structuredClone(snapshot.params) }, relayToVtex });
		return;
	}
	emitAnalyticsEvent(snapshot, relayToVtex);
}

export function queueAnalyticsEvent(event: UnknownEvent): void {
	dispatchAnalyticsEvent(event, false);
}

export function handleAnalyticsMessage(message: MessageEvent): void {
	if (typeof window === 'undefined') return;
	if (message.source !== window || message.origin !== window.location.origin) return;
	const data = message.data as { name?: unknown; params?: unknown; isEcommerceEvent?: unknown };
	if (data?.name !== ANALYTICS_EVENT_TYPE || !data.params || typeof data.params !== 'object') return;
	const wrappedParams = data.params as { name?: unknown; [key: string]: unknown };
	if (typeof wrappedParams.name !== 'string' || !wrappedParams.name.startsWith(STORE_EVENT_PREFIX)) return;
	const { name, ...params } = wrappedParams;
	const event = {
		...params,
		name: name.slice(STORE_EVENT_PREFIX.length),
		isEcommerceEvent: data.isEcommerceEvent ?? true,
	} as UnknownEvent;
	if (typeof event.name !== 'string' || !event.params || typeof event.params !== 'object') return;
	dispatchAnalyticsEvent(event, true);
}

export const AnalyticsHandler = (): null => {
	const onMessage = useCallback((message: MessageEvent) => handleAnalyticsMessage(message), []);

	useEffect(() => {
		const onConsent = (next: ConsentSnapshot) => {
			if (!next.analytics) pendingEvents.splice(0);
			else flushPendingEvents();
		};
		const unsubscribe = subscribeToConsent(onConsent);
		window.addEventListener('message', onMessage);
		if ((window as AnalyticsWindow).__torraGtmReady) markGtmReady();
		return () => {
			unsubscribe();
			window.removeEventListener('message', onMessage);
		};
	}, [onMessage]);

	return null;
};

export default AnalyticsHandler;

export const getCategoriesFromBreadcrumb = ({
	breadcrumbList,
	cutLastLevel = false,
}: {
	breadcrumbList?: StoreBreadcrumbList;
	cutLastLevel?: boolean;
}): string[] => {
	const { itemListElement = [] } = breadcrumbList ?? {};
	const sortedItemListElement = itemListElement.toSorted((a, b) => a.position - b.position);
	const mappedCategories = sortedItemListElement.map((item) => item.name);

	return mappedCategories.slice(0, cutLastLevel ? -1 : undefined);
};

export const mapCategoryList = (categories: string[]): Record<`item_category${number | ''}`, string> => {
	const entries = categories.map((category, index) => [`item_category${index === 0 ? '' : index + 1}`, category]);
	return Object.fromEntries(entries);
};

export const mapProductToAnalyticsItem = ({
	product,
	index = 0,
	quantity = 1,
	item_list_id = '',
	item_list_name = '',
	coupon = '',
	categories = [],
}: {
	product: Product;
	index?: number;
	quantity?: number;
	item_list_id?: string;
	item_list_name?: string;
	coupon?: string;
	categories?: string[];
}): Item => {
	const { name: variantName, isVariantOf, sku, brand } = product;
	const { productGroupID, name } = isVariantOf;
	const { price, listPrice } = getProductPricing(product);

	const discount = Number((price && listPrice ? listPrice - price : 0).toFixed(2));

	const obj: Item = {
		// Important! otherwise Algolia and other analytics will not work
		item_id: `${productGroupID}_${sku}`,
		quantity,
		index,
		price: price ? price - discount : undefined, // Necessário devido à auto "correção" que o app da Sourei faz
		discount,
		item_name: name,
		item_variant: variantName,
		item_brand: brand.name,
		item_list_id,
		item_list_name,
		coupon,
		...mapCategoryList(categories),
	};

	return obj;
};

export const sendViewItemListEvent = ({
	products,
	listId,
	listName,
	categories,
}: {
	products: Product[];
	listId: string;
	listName: string;
	categories: string[];
}) => {
	sendAnalyticsEvent({
		name: 'view_item_list',
		params: {
			item_list_name: listName,
			item_list_id: listId,
			items: products.map((product, index) =>
				mapProductToAnalyticsItem({
					product,
					index,
					item_list_id: listId,
					item_list_name: listName,
					categories,
				}),
			),
		},
	});
};
