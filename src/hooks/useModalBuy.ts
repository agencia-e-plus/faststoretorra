import { create } from 'zustand';

import type { Product } from '../sdk/vtex/product';
import type { AddToCartAnalyticsContext } from '../sdk/analytics';

interface ModalBuyState {
	selectedProduct: Product | null;
	selectedSkuId: string | null;
	addToCartAnalytics: AddToCartAnalyticsContext | null;
	openProduct: (product: Product, analytics?: AddToCartAnalyticsContext) => void;
	closeModal: () => void;
	setSelectedSkuId: (skuId: string | null) => void;
}

export const useModalBuy = create<ModalBuyState>((set) => ({
	selectedProduct: null,
	selectedSkuId: null,
	addToCartAnalytics: null,
	openProduct: (product, analytics) =>
		set({ selectedProduct: product, selectedSkuId: null, addToCartAnalytics: analytics ?? null }),
	closeModal: () => set({ selectedProduct: null, selectedSkuId: null, addToCartAnalytics: null }),
	setSelectedSkuId: (skuId) => set({ selectedSkuId: skuId }),
}));
