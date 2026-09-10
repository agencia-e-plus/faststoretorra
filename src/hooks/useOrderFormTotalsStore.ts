import { create } from 'zustand';

export interface OrderFormTotalsState {
	coupon: string | null;
	discounts: number | null;
	itemsTotal: number | null;
	isSyncing: boolean;
	setTotals: (totals: { coupon?: string | null; discounts: number; itemsTotal: number }) => void;
	setSyncing: (syncing: boolean) => void;
	clearTotals: () => void;
}

export const useOrderFormTotalsStore = create<OrderFormTotalsState>((set) => ({
	coupon: null,
	discounts: null,
	itemsTotal: null,
	isSyncing: false,
	setTotals: ({ coupon, discounts, itemsTotal }) =>
		set((state) => ({
			coupon: coupon === undefined ? state.coupon : coupon,
			discounts,
			itemsTotal,
			isSyncing: false,
		})),
	setSyncing: (isSyncing) => set({ isSyncing }),
	clearTotals: () => set({ coupon: null, discounts: null, itemsTotal: null, isSyncing: false }),
}));
