import { usePDP } from '@faststore/core';
import type { ClientProductQueryQuery, ServerProductQueryQuery } from '@faststore/core/api';
import { create } from 'zustand';
import { useEffect, useMemo } from 'react';
import { getProductPricing, getProductSizes, type Product } from '../sdk/vtex/product';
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
	const product = products[0] as Product | undefined;

	const selectedSkuId = usePDPSelectedSkuStore((state) => state.selectedSkuId);
	const setSelectedSkuId = usePDPSelectedSkuStore((state) => state.setSelectedSkuId);
	const syncProductGroup = usePDPSelectedSkuStore((state) => state.syncProductGroup);

	useEffect(() => {
		syncProductGroup(productGroupID);
	}, [productGroupID, syncProductGroup]);

	const sellerId = product ? (getProductPricing(product).defaultOffer?.seller?.identifier ?? '1') : '1';
	const skuIds = useMemo(
		() =>
			product
				? getProductSizes(product)
						.map(({ skuId }) => skuId)
						.filter(Boolean)
				: [],
		[product],
	);
	const { getQuantity } = useSkuAvailableQuantities(skuIds, sellerId);
	const availableQuantity = getQuantity(selectedSkuId);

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
