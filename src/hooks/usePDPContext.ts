import { usePDP } from '@faststore/core';
import type { ClientProductQueryQuery, ServerProductQueryQuery } from '@faststore/core/api';
import { create } from 'zustand';
import { useEffect, useMemo } from 'react';
import { getProductPricing, getProductSizes, type Product } from '../sdk/vtex/product';
import { useProducts } from './useProducts';
import { useSkuAvailableQuantity } from './useSkuAvailableQuantity';

export interface PDPContext {
	data?: ServerProductQueryQuery & ClientProductQueryQuery['product'] & { isValidating?: boolean };
}

export type PDPContextData = {
	isLoading: boolean;
	product?: Product;
	selectedSkuId?: string;
	availableQuantity?: number;
	isUnavailable?: boolean;
	setSelectedSkuId: (skuId: string) => void;
};

const usePDPSelectedSkuStore = create<{
	selectedSkuId?: string;
	setSelectedSkuId: (skuId: string) => void;
	resetSelectedSkuId: () => void;
}>((set) => ({
	selectedSkuId: undefined,
	setSelectedSkuId: (skuId) => set({ selectedSkuId: skuId }),
	resetSelectedSkuId: () => set({ selectedSkuId: undefined }),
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
	const product = products[0] as Product | undefined;

	const selectedSkuId = usePDPSelectedSkuStore((state) => state.selectedSkuId);
	const setSelectedSkuId = usePDPSelectedSkuStore((state) => state.setSelectedSkuId);
	const resetSelectedSkuId = usePDPSelectedSkuStore((state) => state.resetSelectedSkuId);

	useEffect(() => {
		resetSelectedSkuId();
	}, [productGroupID, resetSelectedSkuId]);

	const sellerId = product ? (getProductPricing(product).defaultOffer?.seller?.identifier ?? '1') : '1';
	const { availableQuantity } = useSkuAvailableQuantity(selectedSkuId, sellerId);

	const isUnavailable = useMemo(() => {
		if (isValidating || isLoading) return false;

		if (!product) return true;

		const sizes = getProductSizes(product);
		const foundCurrentSize = sizes.find(({ skuId }) => skuId === selectedSkuId);
		if (!foundCurrentSize) return false;

		return !foundCurrentSize.inStock;
	}, [product, selectedSkuId, isValidating, isLoading]);

	return {
		product,
		selectedSkuId,
		availableQuantity,
		setSelectedSkuId,
		isUnavailable,
		isLoading: Boolean(isValidating || isLoading),
	};
};
