import { create } from 'zustand';

import type { Product } from '../sdk/vtex/product';

interface ModalBuyState {
	selectedProduct: Product | null;
	selectedSkuId: string | null;
	openProduct: (product: Product) => void;
	closeModal: () => void;
	setSelectedSkuId: (skuId: string | null) => void;
}

export const useModalBuy = create<ModalBuyState>((set) => ({
	selectedProduct: null,
	selectedSkuId: null,
	openProduct: (product) => set({ selectedProduct: product, selectedSkuId: null }),
	closeModal: () => set({ selectedProduct: null, selectedSkuId: null }),
	setSelectedSkuId: (skuId) => set({ selectedSkuId: skuId }),
}));
