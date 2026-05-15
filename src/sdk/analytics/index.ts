import { sendAnalyticsEvent, Item } from '@faststore/sdk';
import { StoreBreadcrumbList } from '@faststore/core/@generated/graphql';
import { Product, getProductPricing } from '../vtex/product';

export const getCategoriesFromBreadcrumb = (breadcrumbList?: StoreBreadcrumbList): string[] => {
	const { itemListElement = [] } = breadcrumbList ?? {};
	return itemListElement.toSorted((a, b) => a.position - b.position).map((item) => item.name);
};

export const mapCategoryList = (categories: string[]): Record<`item_category${number | ''}`, string> => {
	const entries = categories.map((category, index) => [`item_category${index === 0 ? '' : index + 1}`, category]);
	return Object.fromEntries(entries);
};

export const mapProductToAnalyticsItem = ({
	product,
	index,
	quantity = 1,
	item_list_id = '',
	item_list_name = '',
	categories = [],
}: {
	product: Product;
	index?: number;
	quantity?: number;
	item_list_id?: string;
	item_list_name?: string;
	categories?: string[];
}): Item => {
	const { name, id, isVariantOf, sku } = product;
	const { price, listPrice } = getProductPricing(product);

	const discount = Number((price && listPrice ? listPrice - price : 0).toFixed(2));

	const obj: Item = {
		// Important! otherwise Algolia and other analytics will not work
		item_id: `${id}_${sku}`,
		quantity,
		index: index ? index - 1 : -1, // Necessário devido à auto "correção" que o app da Sourei faz
		price: price ? price - discount : undefined, // Necessário devido à auto "correção" que o app da Sourei faz
		discount,
		item_name: name ?? isVariantOf?.name ?? '',
		item_variant: name,
		item_brand: product.brand ? product.brand?.name : '',
		item_list_id,
		item_list_name,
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
	console.log('[DEBUG] BEFORE', { products, listId, listName, categories });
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
	console.log('[DEBUG] AFTER', { products, listId, listName, categories });
};
