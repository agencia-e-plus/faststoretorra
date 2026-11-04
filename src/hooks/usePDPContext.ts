import { usePDP } from '@faststore/core';
import type { ClientProductQueryQuery, ServerProductQueryQuery } from '@faststore/core/api';
import { create } from 'zustand';
import { useEffect, useMemo } from 'react';
import { getProductPricing, getProductSizes, getSkuCatalogQuantity, type Product } from '../sdk/vtex/product';
import { useProducts } from './useProducts';
import { useSkuAvailableQuantities } from './useSkuAvailableQuantity';

export interface PDPContext {
	data?: ServerProductQueryQuery & ClientProductQueryQuery['product'] & { isValidating?: boolean };
}

export type PDPContextData = {
	isLoading: boolean;
	product?: Product;
	selectedSkuId?: string;
	availableQuantity?: number;
	isUnavailable?: boolean;
	/**
	 * Checkout availability when the probe is fresh (`undefined` = still loading).
	 * Prefer this over catalog/IS for size chips and buy/out-of-stock UI.
	 */
	isSkuCheckoutAvailable: (skuId?: string) => boolean | undefined;
	setSelectedSkuId: (skuId: string) => void;
};

const usePDPSelectedSkuStore = create<{
	selectedSkuId?: string;
	productGroupID?: string;
	setSelectedSkuId: (skuId: string) => void;
	syncProductGroup: (productGroupID?: string) => void;
}>((set) => ({
	selectedSkuId: undefined,
	productGroupID: undefined,
	setSelectedSkuId: (skuId) => set({ selectedSkuId: skuId }),
	syncProductGroup: (productGroupID) =>
		set((state) => {
			if (!productGroupID || state.productGroupID === productGroupID) return state;
			return { productGroupID, selectedSkuId: undefined };
		}),
}));

export const usePDPContext = (): PDPContextData => {
	const { data } = usePDP() as PDPContext;
	const { product: pdpProduct, isValidating } = data ?? {};
	const { isVariantOf } = pdpProduct ?? {};
	const { productGroupID } = isVariantOf ?? {};

	const { products, isLoading } = useProducts({
		type: 'products',
		products: [productGroupID ?? ''],
	});
	const product = (products[0] ?? pdpProduct) as Product | undefined;

	const selectedSkuId = usePDPSelectedSkuStore((state) => state.selectedSkuId);
	const setSelectedSkuId = usePDPSelectedSkuStore((state) => state.setSelectedSkuId);
	const syncProductGroup = usePDPSelectedSkuStore((state) => state.syncProductGroup);

	useEffect(() => {
		syncProductGroup(productGroupID);
	}, [productGroupID, syncProductGroup]);

	const sellerId = product ? (getProductPricing(product).defaultOffer?.seller?.identifier ?? '1') : '1';
	const skuIds = useMemo(() => {
		if (!product) return [];

		const fromSizes = getProductSizes(product)
			.map(({ skuId }) => skuId)
			.filter(Boolean);
		if (fromSizes.length > 0) return fromSizes;

		const fallback = product.sku || product.id;
		return fallback ? [fallback] : [];
	}, [product]);
	const { getQuantity, isCheckoutAvailable } = useSkuAvailableQuantities(skuIds, sellerId);

	const catalogQuantity = useMemo(
		() => getSkuCatalogQuantity(product, selectedSkuId, sellerId),
		[product, selectedSkuId, sellerId],
	);

	// Checkout probe is authoritative for low stock / OOS; catalog is fallback for tip when probe is null.
	const availableQuantity = useMemo(() => {
		const checkoutQuantity = getQuantity(selectedSkuId);
		if (typeof checkoutQuantity === 'number') return checkoutQuantity;
		return catalogQuantity;
	}, [getQuantity, selectedSkuId, catalogQuantity]);

	const isUnavailable = useMemo(() => {
		if (isValidating || isLoading) return false;

		if (!product) return true;

		const sizes = getProductSizes(product);

		// Selected SKU: Checkout wins both ways when the probe is fresh.
		if (selectedSkuId) {
			const checkout = isCheckoutAvailable(selectedSkuId);
			if (checkout === false) return true;
			if (checkout === true) return false;

			const foundCurrentSize = sizes.find(({ skuId }) => skuId === selectedSkuId);
			if (foundCurrentSize) return !foundCurrentSize.inStock;
			return !getProductPricing(product).isAvailable;
		}

		// No size selected: unavailable only if every size is OOS (Checkout when ready, else catalog).
		if (sizes.length > 0) {
			return sizes.every(({ skuId, inStock }) => {
				const checkout = isCheckoutAvailable(skuId);
				if (checkout === false) return true;
				if (checkout === true) return false;
				return !inStock;
			});
		}

		const productSku = product.sku;
		if (productSku) {
			const checkout = isCheckoutAvailable(productSku);
			if (checkout === false) return true;
			if (checkout === true) return false;
		}

		return !getProductPricing(product).isAvailable;
	}, [product, selectedSkuId, isValidating, isLoading, isCheckoutAvailable]);

	return {
		product,
		selectedSkuId,
		availableQuantity,
		setSelectedSkuId,
		isUnavailable,
		isSkuCheckoutAvailable: isCheckoutAvailable,
		isLoading: Boolean(isValidating || isLoading),
	};
};
