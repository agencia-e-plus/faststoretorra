import { useEffect, useRef } from 'react';

import type { StoreBreadcrumbList } from '@faststore/core/api';

import type { Product } from '../vtex/product';
import { sendViewItemEvent } from './events';
import { getCategoriesFromBreadcrumb } from './index';
import { onceInScope } from './scope';

/**
 * Dispara `view_item` uma vez por produto na PDP. Evita `onLoad` no container — no React
 * repete a cada imagem filha carregada (mesmo problema corrigido em `useViewItemList`).
 * A deduplicação é por escopo de página: A → B → A dispara de novo.
 *
 * @param canonicalSku SKU da rota/SSR (`usePDP().data.product.sku`) — evita disparo duplo quando
 * `useProducts` devolve outro representante do grupo antes de estabilizar.
 * @param ready `false` segura o disparo (ex.: sorteio do teste A/B de layout ainda não rodou).
 * @param pdpLayout versão do layout da PDP exibida — enviada como `pdp_layout`.
 */
export function useViewItem(
	product: Product | undefined,
	breadcrumbList?: StoreBreadcrumbList,
	canonicalSku?: string,
	waitForCanonicalSku = false,
	ready = true,
	pdpLayout?: string,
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
		if (!ready) return;
		if (!onceInScope(`view_item|${productGroupID}`)) return;

		sendViewItemEvent({
			product: currentProduct,
			selectedSkuId: skuForEvent,
			categories: getCategoriesFromBreadcrumb({ breadcrumbList: breadcrumbRef.current, cutLastLevel: true }),
			pdpLayout,
		});
	}, [productGroupID, skuForEvent, canonicalSku, waitForCanonicalSku, ready, pdpLayout]);
}
