import { create } from 'zustand';
import type { ShippingSla } from '@faststore/core/api';

interface ShippingStore {
	simulateResult: ShippingSla[] | null;
	shippingPrice: number | null;
	setSimulation: (slas: ShippingSla[] | null, shippingPrice: number | null) => void;
	clearSimulation: () => void;
}

export const useShippingStore = create<ShippingStore>((set) => ({
	simulateResult: null,
	shippingPrice: null,
	setSimulation: (slas, shippingPrice) => set({ simulateResult: slas, shippingPrice }),
	clearSimulation: () => set({ simulateResult: null, shippingPrice: null }),
}));
