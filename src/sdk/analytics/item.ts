import type { Item } from '@faststore/sdk';

import { compact, round2 } from './utils';

/** Contexto da lista de onde o item veio (GA4 `item_list_id` / `item_list_name` / `index`). */
export type ListContext = {
	item_list_id?: string;
	item_list_name?: string;
	index?: number;
};

export interface AnalyticsItemInput extends ListContext {
	productGroupID: string;
	sku: string;
	/** Nome do produto (sem o tamanho). */
	name: string;
	/** Nome do SKU (tamanho). */
	variant?: string;
	brand?: string;
	/** Preço de venda unitário. */
	price?: number;
	/** Preço "de" unitário. */
	listPrice?: number;
	quantity?: number;
	categories?: string[];
}

export const mapCategoryList = (categories: string[]): Record<`item_category${number | ''}`, string> => {
	const entries = categories
		.slice(0, 5)
		.map((category, index) => [`item_category${index === 0 ? '' : index + 1}`, category]);
	return Object.fromEntries(entries);
};

/**
 * Item GA4 canônico. `price` é o preço de venda e `discount` o desconto unitário
 * (list − venda), conforme a spec do GA4 — nunca subtrair o desconto do preço.
 *
 * `item_id` = `${productGroupID}_${sku}` (Algolia depende deste formato).
 */
export function buildItem({
	productGroupID,
	sku,
	name,
	variant,
	brand,
	price,
	listPrice,
	quantity = 1,
	categories = [],
	index,
	item_list_id,
	item_list_name,
}: AnalyticsItemInput): Item {
	const unitPrice = typeof price === 'number' && price > 0 ? round2(price) : undefined;
	const discount =
		unitPrice != null && typeof listPrice === 'number' && listPrice > unitPrice
			? round2(listPrice - unitPrice)
			: undefined;

	return compact({
		item_id: `${productGroupID}_${sku}`,
		item_name: name,
		item_variant: variant,
		item_brand: brand,
		price: unitPrice,
		discount,
		quantity,
		index,
		item_list_id,
		item_list_name,
		...mapCategoryList(categories),
	}) as Item;
}

/**
 * O orderForm da VTEX devolve `name` = "Produto Cor Tamanho" e `skuName` = "Tamanho".
 * Remove o sufixo do SKU para alinhar `item_name` com os demais eventos.
 */
export function stripSkuSuffix(name: string | null | undefined, skuName: string | null | undefined): string | null {
	if (!name) return null;
	const suffix = skuName?.trim();
	if (!suffix) return null;

	const trimmed = name.trim();
	if (trimmed === suffix || !trimmed.endsWith(` ${suffix}`)) return null;

	return trimmed.slice(0, -(suffix.length + 1)).trim() || null;
}
