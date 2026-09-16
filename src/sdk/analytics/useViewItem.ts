import { useEffect } from 'react';

import type { StoreBreadcrumbList } from '@faststore/core/api';

import type { Product } from '../vtex/product';
import { getProductPricing } from '../vtex/product';
import { getCategoriesFromBreadcrumb, mapProductToAnalyticsItem } from './index';
import { sendAnalyticsEvent } from '@faststore/sdk';

const recentViewItems = new Map<string, number>();
const VIEW_ITEM_DEDUPE_MS = 2000;

function shouldSkipViewItem(key: string): boolean {
	const last = recentViewItems.get(key);
	const now = Date.now();
	if (last != null && now - last < VIEW_ITEM_DEDUPE_MS) return true;
	recentViewItems.set(key, now);
	return false;
}

/**
 * Dispara `view_item` uma vez por SKU na PDP. Evita `onLoad` no container — no React
 * repete a cada imagem filha carregada (mesmo problema corrigido em `useViewItemList`).
 */
export function useViewItem(product: Product | undefined, breadcrumbList?: StoreBreadcrumbList): void {
	const viewItemKey = product ? `${product.isVariantOf.productGroupID}_${product.sku}` : undefined;

	useEffect(() => {
		if (!product || !viewItemKey || shouldSkipViewItem(viewItemKey)) return;

		const { price } = getProductPricing(product);

		sendAnalyticsEvent({
			name: 'view_item',
			params: {
				currency: 'BRL',
				value: price,
				items: [
					mapProductToAnalyticsItem({
						product,
						index: 0,
						categories: getCategoriesFromBreadcrumb({ breadcrumbList, cutLastLevel: true }),
					}),
				],
			},
		});
	}, [product, viewItemKey, breadcrumbList]);
}
