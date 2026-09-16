import { useEffect, useRef } from 'react';
import { sendAnalyticsEvent } from '@faststore/sdk';

import type { StoreBreadcrumbList } from '@faststore/core/api';

import type { Product } from '../vtex/product';
import { getProductPricing, getProductSizes } from '../vtex/product';
import { getCategoriesFromBreadcrumb, mapProductToAnalyticsItem } from './index';

/** Uma vez por productGroupID (sobrevive remount do Strict Mode). */
const sentViewItemByGroup = new Set<string>();

function productWithSku(product: Product, sku: string): Product {
	if (product.sku === sku) return product;

	const size = getProductSizes(product).find(({ skuId }) => skuId === sku);

	return {
		...product,
		sku,
		name: size?.size ?? product.name,
	};
}

/**
 * Dispara `view_item` uma vez por produto na PDP. Evita `onLoad` no container — no React
 * repete a cada imagem filha carregada (mesmo problema corrigido em `useViewItemList`).
 *
 * @param canonicalSku SKU da rota/SSR (`usePDP().data.product.sku`) — evita disparo duplo quando
 * `useProducts` devolve outro representante do grupo antes de estabilizar.
 */
export function useViewItem(
	product: Product | undefined,
	breadcrumbList?: StoreBreadcrumbList,
	canonicalSku?: string,
	waitForCanonicalSku = false,
): void {
	const productGroupID = product?.isVariantOf?.productGroupID;
	const skuForEvent = canonicalSku ?? product?.sku;

	const productRef = useRef(product);
	const breadcrumbRef = useRef(breadcrumbList);
	productRef.current = product;
	breadcrumbRef.current = breadcrumbList;

	useEffect(() => {
		const currentProduct = productRef.current;
		if (!currentProduct || !productGroupID || !skuForEvent) return;
		if (waitForCanonicalSku && !canonicalSku) return;

		if (sentViewItemByGroup.has(productGroupID)) return;
		sentViewItemByGroup.add(productGroupID);

		const analyticsProduct = productWithSku(currentProduct, skuForEvent);
		const { price } = getProductPricing(analyticsProduct);

		sendAnalyticsEvent({
			name: 'view_item',
			params: {
				currency: 'BRL',
				value: price,
				items: [
					mapProductToAnalyticsItem({
						product: analyticsProduct,
						index: 0,
						categories: getCategoriesFromBreadcrumb({
							breadcrumbList: breadcrumbRef.current,
							cutLastLevel: true,
						}),
					}),
				],
			},
		});
	}, [productGroupID, skuForEvent, canonicalSku, waitForCanonicalSku]);
}
