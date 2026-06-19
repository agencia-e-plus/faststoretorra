import { create } from 'zustand';

import type { Product } from '../sdk/vtex/product';

interface ModalSimilarsState {
	selectedProduct: Product | null;
	openProduct: (product: Product) => void;
	closeModal: () => void;
}

export const useModalSimilars = create<ModalSimilarsState>((set) => ({
	selectedProduct: null,
	openProduct: (product) => set({ selectedProduct: product }),
	closeModal: () => set({ selectedProduct: null }),
}));
