import { create } from 'zustand';

export interface OrderFormTotalsState {
	discounts: number | null;
	itemsTotal: number | null;
	isSyncing: boolean;
	setTotals: (totals: { discounts: number; itemsTotal: number }) => void;
	setSyncing: (syncing: boolean) => void;
	clearTotals: () => void;
}

export const useOrderFormTotalsStore = create<OrderFormTotalsState>((set) => ({
	discounts: null,
	itemsTotal: null,
	isSyncing: false,
	setTotals: ({ discounts, itemsTotal }) => set({ discounts, itemsTotal, isSyncing: false }),
	setSyncing: (isSyncing) => set({ isSyncing }),
	clearTotals: () => set({ discounts: null, itemsTotal: null, isSyncing: false }),
}));
