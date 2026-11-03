import { create } from 'zustand';

export const stockLimitKey = (sku: string, seller: string) => `${sku}::${seller}`;

interface StockLimitsState {
	limits: Record<string, number>;
	setLimit: (sku: string, seller: string, quantity: number) => void;
	tightenLimit: (sku: string, seller: string, quantity: number) => void;
	/** Drops a stale cap when checkout accepted more units than the stored limit. */
	clearLimitWhenExceeded: (sku: string, seller: string, quantity: number) => void;
	getLimit: (sku: string, seller: string) => number | undefined;
}

export const useStockLimitsStore = create<StockLimitsState>((set, get) => ({
	limits: {},
	setLimit: (sku, seller, quantity) => {
		if (!sku || !Number.isFinite(quantity) || quantity < 0) return;

		const key = stockLimitKey(sku, seller);
		if (get().limits[key] != null) return;

		set((state) => ({ limits: { ...state.limits, [key]: quantity } }));
	},
	tightenLimit: (sku, seller, quantity) => {
		if (!sku || !Number.isFinite(quantity) || quantity < 0) return;

		const key = stockLimitKey(sku, seller);
		const current = get().limits[key];
		if (current != null && quantity >= current) return;

		set((state) => ({ limits: { ...state.limits, [key]: quantity } }));
	},
	clearLimitWhenExceeded: (sku, seller, quantity) => {
		if (!sku || !Number.isFinite(quantity)) return;

		const key = stockLimitKey(sku, seller);
		const current = get().limits[key];
		if (current == null || quantity <= current) return;

		set((state) => {
			const { [key]: _removed, ...limits } = state.limits;
			return { limits };
		});
	},
	getLimit: (sku, seller) => get().limits[stockLimitKey(sku, seller)],
}));

export const useItemStockLimit = (sku: string, seller: string) =>
	useStockLimitsStore((state) => state.limits[stockLimitKey(sku, seller)]);
