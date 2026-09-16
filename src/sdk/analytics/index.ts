import { sendAnalyticsEvent, Item } from '@faststore/sdk';
import { StoreBreadcrumbList } from '@faststore/core/api';
import { Product, getProductPricing } from '../vtex/product';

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

export const sendSelectItemEvent = ({
	product,
	index = 0,
	item_list_id = '',
	item_list_name = '',
	categories = [],
}: {
	product: Product;
	index?: number;
	item_list_id?: string;
	item_list_name?: string;
	categories?: string[];
}) => {
	sendAnalyticsEvent({
		name: 'select_item',
		params: {
			item_list_id,
			item_list_name,
			items: [
				mapProductToAnalyticsItem({
					product,
					index,
					item_list_id,
					item_list_name,
					categories,
				}),
			],
		},
	});
};

export const sendViewItemListEvent = ({
	products,
	listId,
	listName,
	categories,
	startIndex = 0,
}: {
	products: Product[];
	listId: string;
	listName: string;
	categories: string[];
	/** Posição inicial no grid (ex.: páginas do infinite scroll já enviadas). */
	startIndex?: number;
}) => {
	if (products.length === 0) return;

	sendAnalyticsEvent({
		name: 'view_item_list',
		params: {
			item_list_name: listName,
			item_list_id: listId,
			items: products.map((product, index) =>
				mapProductToAnalyticsItem({
					product,
					index: startIndex + index,
					item_list_id: listId,
					item_list_name: listName,
					categories,
				}),
			),
		},
	});
};
