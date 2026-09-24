import { sendAnalyticsEvent, type Item, type UnknownEvent } from '@faststore/sdk';

import { type Product, getProductPricing, getProductSizes } from '../vtex/product';
import { readListAttribution, saveListAttribution } from './attribution';
import { buildItem, resolveProductCategories, type ListContext } from './item';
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
		// A hierarquia do próprio produto vence o `categories` do chamador (breadcrumb da página).
		categories: resolveProductCategories(product, categories),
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

export const sendViewItemEvent = ({
	product,
	selectedSkuId,
	categories = [],
}: {
	product: Product;
	selectedSkuId?: string;
	categories?: string[];
}) => {
	const { item_list_id, item_list_name } = readListAttribution(product.isVariantOf?.productGroupID) ?? {};
	const items = [mapProductToAnalyticsItem({ product, selectedSkuId, categories, item_list_id, item_list_name })];

	sendAnalyticsEvent({ name: 'view_item', params: compact(moneyParams(items)) });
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

/**
 * Mudança de quantidade confirmada no carrinho: delta > 0 → add_to_cart, < 0 → remove_from_cart.
 * `index` = posição da linha no carrinho (mesmo índice do `view_cart`); a atribuição de lista
 * do `select_item`, quando existe, traz o próprio `index` e vence.
 */
export const sendCartItemDeltaEvent = ({
	item,
	delta,
	index,
}: {
	item: AnalyticsCartItem;
	delta: number;
	index?: number;
}) => {
	if (!delta) return;

	const quantity = Math.abs(delta);
	const position: ListContext = typeof index === 'number' && index >= 0 ? { index } : {};
	const attributed = delta > 0 ? readListAttribution(item.itemOffered.isVariantOf.productGroupID) : undefined;
	const list = attributed ? { ...position, ...compact(attributed) } : position;
	const items = [mapCartItemToAnalyticsItem({ item, quantity, ...list })];

	sendAnalyticsEvent({
		name: delta > 0 ? 'add_to_cart' : 'remove_from_cart',
		params: compact(moneyParams(items)),
	});
};

export const sendRemoveFromCartEvent = ({
	item,
	quantity,
	index,
}: {
	item: AnalyticsCartItem;
	quantity?: number;
	index?: number;
}) => sendCartItemDeltaEvent({ item, delta: -(quantity ?? item.quantity), index });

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
