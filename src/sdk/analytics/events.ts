import { sendAnalyticsEvent, type Item, type UnknownEvent } from '@faststore/sdk';

import { type Product, getProductPricing, getProductSizes } from '../vtex/product';
import { readListAttribution, saveListAttribution } from './attribution';
import { buildItem, type ListContext } from './item';
import type { Promotion } from './promotion';
import { CURRENCY, compact, sumValue } from './utils';

export type AddToCartAnalyticsContext = ListContext & {
	categories?: string[];
};

export type AnalyticsCartItem = {
	quantity: number;
	price: number;
	listPrice: number;
	itemOffered: {
		sku: string;
		name: string;
		brand: { name: string };
		isVariantOf: {
			productGroupID: string;
			name: string;
		};
		categories?: string[];
	};
};

/** Produto com o SKU escolhido (o `product` de listagens/PDP vem com o SKU padrão). */
export const productWithSelectedSku = (product: Product, selectedSkuId?: string): Product => {
	if (!selectedSkuId || product.sku === selectedSkuId) return product;

	const size = getProductSizes(product).find(({ skuId }) => skuId === selectedSkuId);

	return {
		...product,
		sku: selectedSkuId,
		name: size?.size ?? product.name,
	};
};

export const mapProductToAnalyticsItem = ({
	product,
	selectedSkuId,
	quantity = 1,
	categories = [],
	...list
}: {
	product: Product;
	selectedSkuId?: string;
	quantity?: number;
	categories?: string[];
} & ListContext): Item => {
	const analyticsProduct = productWithSelectedSku(product, selectedSkuId);
	const { name: variantName, isVariantOf, sku, brand } = analyticsProduct;
	const { price, listPrice } = getProductPricing(analyticsProduct);

	return buildItem({
		productGroupID: isVariantOf.productGroupID,
		sku,
		name: isVariantOf.name,
		variant: variantName,
		brand: brand?.name,
		price,
		listPrice,
		quantity,
		categories,
		...list,
	});
};

export const mapCartItemToAnalyticsItem = ({
	item,
	quantity,
	...list
}: {
	item: AnalyticsCartItem;
	quantity?: number;
} & ListContext): Item => {
	const { itemOffered, price, listPrice } = item;

	return buildItem({
		productGroupID: itemOffered.isVariantOf.productGroupID,
		sku: itemOffered.sku,
		name: itemOffered.isVariantOf.name,
		variant: itemOffered.name,
		brand: itemOffered.brand?.name,
		price,
		listPrice,
		quantity: quantity ?? item.quantity,
		categories: itemOffered.categories,
		...list,
	});
};

/** Contexto explícito vence; sem lista, usa a do último `select_item` deste produto. */
const withAttribution = (productGroupID: string | undefined, context: ListContext): ListContext => {
	if (context.item_list_id || context.item_list_name) return context;

	const stored = readListAttribution(productGroupID);
	return stored ? { ...stored, ...compact(context) } : context;
};

const moneyParams = (items: Item[]) => ({ currency: CURRENCY, value: sumValue(items), items });

export type CheckoutAnalyticsPayload = {
	currency: typeof CURRENCY;
	value: number;
	coupon?: string;
	items: Item[];
	shipping_tier?: string;
	payment_type?: string;
};

export const sendBeginCheckoutEvent = (payload: CheckoutAnalyticsPayload) =>
	sendAnalyticsEvent({ name: 'begin_checkout', params: compact(payload) });

export const sendAddShippingInfoEvent = (payload: CheckoutAnalyticsPayload) =>
	sendAnalyticsEvent({ name: 'add_shipping_info', params: compact(payload) });

export const sendAddPaymentInfoEvent = (payload: CheckoutAnalyticsPayload) =>
	sendAnalyticsEvent({ name: 'add_payment_info', params: compact(payload) });

export const sendViewItemEvent = ({
	product,
	selectedSkuId,
	categories = [],
	pdpLayout,
}: {
	product: Product;
	selectedSkuId?: string;
	categories?: string[];
	/** Versão do layout da PDP (teste A/B v1 × v2). */
	pdpLayout?: string;
}) => {
	const { item_list_id, item_list_name } = readListAttribution(product.isVariantOf?.productGroupID) ?? {};
	const items = [mapProductToAnalyticsItem({ product, selectedSkuId, categories, item_list_id, item_list_name })];

	sendAnalyticsEvent({ name: 'view_item', params: compact({ ...moneyParams(items), pdp_layout: pdpLayout }) });
};

export const sendAddToCartEvent = ({
	product,
	selectedSkuId,
	quantity = 1,
	categories = [],
	...context
}: {
	product: Product;
	selectedSkuId: string;
	quantity?: number;
} & AddToCartAnalyticsContext) => {
	const list = withAttribution(product.isVariantOf?.productGroupID, context);
	const items = [mapProductToAnalyticsItem({ product, selectedSkuId, quantity, categories, ...list })];

	sendAnalyticsEvent({ name: 'add_to_cart', params: compact(moneyParams(items)) });
};

/** Mudança de quantidade confirmada no carrinho: delta > 0 → add_to_cart, < 0 → remove_from_cart. */
export const sendCartItemDeltaEvent = ({ item, delta }: { item: AnalyticsCartItem; delta: number }) => {
	if (!delta) return;

	const quantity = Math.abs(delta);
	const list = delta > 0 ? withAttribution(item.itemOffered.isVariantOf.productGroupID, {}) : {};
	const items = [mapCartItemToAnalyticsItem({ item, quantity, ...list })];

	sendAnalyticsEvent({
		name: delta > 0 ? 'add_to_cart' : 'remove_from_cart',
		params: compact(moneyParams(items)),
	});
};

export const sendRemoveFromCartEvent = ({ item, quantity }: { item: AnalyticsCartItem; quantity?: number }) =>
	sendCartItemDeltaEvent({ item, delta: -(quantity ?? item.quantity) });

export const sendViewCartEvent = (cartItems: AnalyticsCartItem[]) => {
	if (cartItems.length === 0) return;

	const items = cartItems.map((item, index) => mapCartItemToAnalyticsItem({ item, index }));
	sendAnalyticsEvent({ name: 'view_cart', params: compact(moneyParams(items)) });
};

export const sendAddToWishlistEvent = ({
	product,
	selectedSkuId,
	categories = [],
	...context
}: {
	product: Product;
	selectedSkuId?: string;
	categories?: string[];
} & ListContext) => {
	const list = withAttribution(product.isVariantOf?.productGroupID, context);
	const items = [mapProductToAnalyticsItem({ product, selectedSkuId, categories, ...list })];

	sendAnalyticsEvent({ name: 'add_to_wishlist', params: compact(moneyParams(items)) });
};

export const sendSelectItemEvent = ({
	product,
	index = 0,
	item_list_id,
	item_list_name,
	categories = [],
}: {
	product: Product;
	index?: number;
	item_list_id?: string;
	item_list_name?: string;
	categories?: string[];
}) => {
	saveListAttribution(product.isVariantOf?.productGroupID, { item_list_id, item_list_name, index });

	sendAnalyticsEvent({
		name: 'select_item',
		params: compact({
			item_list_id,
			item_list_name,
			items: [mapProductToAnalyticsItem({ product, index, item_list_id, item_list_name, categories })],
		}),
	});

	// Intelligent Search `search.click`: o handler VTEX do core só envia em `/s?q=` e exige
	// `item_id` = productGroupID e `index` truthy (posição 1-based).
	const productGroupID = product.isVariantOf?.productGroupID;
	if (!productGroupID || typeof window === 'undefined') return;

	sendAnalyticsEvent<UnknownEvent>({
		name: 'search_select_item',
		isEcommerceEvent: false,
		params: {
			url: window.location.href,
			items: [{ item_id: productGroupID, item_variant: product.sku, index: index + 1 }],
		},
	});
};

export const sendViewItemListEvent = ({
	products,
	listId,
	listName,
	categories = [],
	startIndex = 0,
	indexes,
}: {
	products: Product[];
	listId: string;
	listName: string;
	categories?: string[];
	/** Posição inicial no grid (ex.: páginas do infinite scroll já enviadas). */
	startIndex?: number;
	/** Posição absoluta de cada produto (sobrepõe `startIndex`). */
	indexes?: number[];
}) => {
	if (products.length === 0) return;

	sendAnalyticsEvent({
		name: 'view_item_list',
		params: compact({
			item_list_id: listId,
			item_list_name: listName,
			items: products.map((product, position) =>
				mapProductToAnalyticsItem({
					product,
					index: indexes?.[position] ?? startIndex + position,
					item_list_id: listId,
					item_list_name: listName,
					categories,
				}),
			),
		}),
	});
};

const promotionItems = (promotion: Promotion) => [
	compact({
		item_id: promotion.promotion_id ?? promotion.promotion_name,
		item_name: promotion.promotion_name ?? promotion.promotion_id,
		...promotion,
	}) as Item,
];

export const sendViewPromotionEvent = (promotion: Promotion) =>
	sendAnalyticsEvent({ name: 'view_promotion', params: { ...promotion, items: promotionItems(promotion) } });

export const sendSelectPromotionEvent = (promotion: Promotion) =>
	sendAnalyticsEvent({ name: 'select_promotion', params: { ...promotion, items: promotionItems(promotion) } });

/** `search` é um evento "flat" (fora de `ecommerce`) no GA4. */
export const sendSearchEvent = (term: string) => {
	const search_term = term.trim();
	if (!search_term) return;

	sendAnalyticsEvent<UnknownEvent>({ name: 'search', isEcommerceEvent: false, params: { search_term } });
};

export type TopFilterClickPayload = {
	page_type: string;
	page_name?: string;
	filter_name: string;
	filter_value: string;
	/** `select` ao aplicar o filtro, `remove` ao desmarcar. */
	action: 'select' | 'remove';
	layout_type: string;
	device_type: 'mobile' | 'desktop';
	result_count?: number;
};

/** Evento "flat" (fora de `ecommerce`). Clique numa opção da seção Top Filters (`result_count` = total após a listagem atualizar). */
export const sendTopFilterClickEvent = (payload: TopFilterClickPayload) =>
	sendAnalyticsEvent<UnknownEvent>({ name: 'top_filter_click', isEcommerceEvent: false, params: compact(payload) });

export type GenerateLeadPayload = {
	campaign_id: string;
	destination: string;
	page_path: string;
};

/** Evento "flat" (fora de `ecommerce`). Disparado quando a seção EmailCapture confirma o cadastro do lead na integração configurada. */
export const sendGenerateLeadEvent = (payload: GenerateLeadPayload) =>
	sendAnalyticsEvent<UnknownEvent>({ name: 'generate_lead', isEcommerceEvent: false, params: compact(payload) });
