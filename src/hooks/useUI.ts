import { create } from 'zustand';

interface UIState {
	menuVisible: boolean;
	setMenuVisible: (value: boolean) => void;
	cartVisible: boolean;
	setCartVisible: (value: boolean) => void;
	closeAll: () => void;
}

export const useUI = create<UIState>((set) => ({
	menuVisible: false,
	setMenuVisible: (value) => set({ menuVisible: value }),
	cartVisible: false,
	setCartVisible: (value) => set({ cartVisible: value }),
	closeAll: () => set({ menuVisible: false, cartVisible: false }),
}));
