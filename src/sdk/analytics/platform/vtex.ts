import type { UnknownEvent } from '@faststore/sdk';
import storeConfig from '../../../../discovery.config';

type RequestCaptureSender = (eventName: string, eventParams: Record<string, unknown>) => void;

type AnalyticsWindow = Window & {
	sendrc?: RequestCaptureSender;
};

const sendRequestCaptureEvent = (eventName: string, eventParams: Record<string, unknown>): void => {
	if (typeof window === 'undefined') return;
	const sender = (window as AnalyticsWindow).sendrc;
	if (typeof sender === 'function') sender(eventName, eventParams);
};

const isFullTextSearch = (value: string): boolean => {
	try {
		const url = new URL(value);
		return /^\/s\/?$/.test(url.pathname) && typeof url.searchParams.get('q') === 'string';
	} catch {
		return false;
	}
};

const handleRequestCaptureEvent = (event: UnknownEvent): void => {
	if (event.name === 'page_view') {
		const params = event.params as Record<string, any>;
		const page = params.page as Record<string, any> | undefined;
		const pageType = page?.type ?? params.type;
		switch (pageType) {
			case 'plp': {
				if (!String(params.page_location ?? '').includes('fuzzy')) return;
				const collection = params.data?.collection;
				const categories = collection?.breadcrumbList?.itemListElement ?? [];
				if (categories.length > 1) {
					sendRequestCaptureEvent('categoryView', {
						departmentName: categories[0]?.name,
						categoryId: collection?.id,
						categoryName: categories.at(-1)?.name,
					});
				} else {
					sendRequestCaptureEvent('departmentView', {
						departmentId: collection?.id,
						departmentName: categories[0]?.name,
					});
				}
				return;
			}
			case 'pdp': {
				const product = params.data;
				const categories = product?.breadcrumbList?.itemListElement ?? [];
				const offers = product?.offers?.offers ?? [];
				const outOfStock = offers.filter(
					(offer: Record<string, any>) => offer.availability === 'https://schema.org/OutOfStock',
				);
				sendRequestCaptureEvent('productView', {
					skuStockOutFromProductDetail: outOfStock,
					productId: product?.isVariantOf?.productGroupID,
					productName: product?.isVariantOf?.name,
					productBrandName: product?.brand?.name,
					productDepartmentName: categories[0]?.name ?? '',
					productCategoryName: categories.length > 1 ? categories.at(-2)?.name : '',
					productPrice: offers[0]?.price,
					productListPrice: offers[0]?.listPrice,
					sellerId: offers[0]?.seller?.identifier,
					sellerIds: offers.map((offer: Record<string, any>) => offer.seller?.identifier).join(','),
				});
				return;
			}
			case 'home':
				sendRequestCaptureEvent('homeView', {});
				return;
			case 'search':
				return;
			default:
				sendRequestCaptureEvent('otherView', {});
		}
	}

	if (event.name === 'intelligent_search_query') {
		const params = event.params as Record<string, any>;
		sendRequestCaptureEvent('internalSiteSearchView', {
			siteSearchTerm: params.term,
			siteSearchForm: params.url,
			siteSearchResults: params.totalCount,
		});
	}
};

const getCookie = (name: string): string | undefined => {
	if (typeof document === 'undefined') return undefined;
	const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
	return match ? decodeURIComponent(match[1]) : undefined;
};

const randomToken = (): string =>
	typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
		? crypto.randomUUID().replaceAll('-', '')
		: (Math.random() * 1e6).toFixed(0);

export const getSearchCookieDomain = (hostname: string): string | undefined => {
	const configuredHostname = new URL(storeConfig.storeUrl).hostname.toLowerCase().replace(/^www\./, '');
	const currentHostname = hostname.toLowerCase();
	if (currentHostname !== configuredHostname && !currentHostname.endsWith(`.${configuredHostname}`)) return undefined;
	return configuredHostname;
};

const getSearchCookie = (name: string, maxAge: number): string => {
	const current = getCookie(name) ?? randomToken();
	if (typeof document !== 'undefined') {
		const domain = getSearchCookieDomain(window.location.hostname);
		document.cookie = `${name}=${current}; max-age=${maxAge}${domain ? `; domain=.${domain}` : ''}; path=/;`;
	}
	return current;
};

const sendSearchEvent = (payload: Record<string, unknown>): void => {
	if (typeof window === 'undefined') return;
	const enriched = {
		...payload,
		userAgent: navigator.userAgent,
		anonymous: getSearchCookie('vtex-search-anonymous', 365 * 24 * 3600),
		session: getSearchCookie('vtex-search-session', 30 * 60),
	};
	void fetch(`https://sp.vtex.com/event-api/v1/${storeConfig.api.storeId}/event`, {
		method: 'POST',
		body: JSON.stringify(enriched),
		headers: { 'content-type': 'application/json' },
	}).catch(() => undefined);
};

const handleSearchEvent = (event: UnknownEvent): void => {
	const params = event.params as Record<string, any>;
	if (event.name === 'search_select_item') {
		if (!isFullTextSearch(String(params.url ?? ''))) return;
		for (const item of params.items ?? []) {
			const position = item.index;
			const productId = item.item_id ?? item.item_variant;
			if (productId && position) {
				sendSearchEvent({
					type: 'search.click',
					productId,
					position,
					url: params.url,
					text: new URL(params.url).searchParams.get('q') ?? '<empty>',
				});
			}
		}
		return;
	}
	const searchTypes: Record<string, string> = {
		intelligent_search_query: 'search.query',
		intelligent_search_autocomplete_query: 'search.autocomplete.query',
	};
	const type = searchTypes[event.name];
	if (type) {
		sendSearchEvent({
			type,
			url: params.url,
			text: params.term,
			misspelled: params.isTermMisspelled,
			match: params.totalCount,
			operator: params.logicalOperator,
			locale: params.locale,
		});
		return;
	}
	if (event.name === 'intelligent_search_autocomplete_click') {
		sendSearchEvent({
			type: 'search.autocomplete.click',
			text: params.term,
			url: params.url ?? '',
			productId: params.productId ?? '',
			...(params.position ? { position: params.position } : {}),
		});
	}
};

export default function sendVtexAnalytics(event: UnknownEvent): void {
	handleRequestCaptureEvent(event);
	handleSearchEvent(event);
}
