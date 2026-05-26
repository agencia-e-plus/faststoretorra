import { create } from 'zustand';

interface UIState {
	menuVisible: boolean;
	setMenuVisible: (value: boolean) => void;
	cartVisible: boolean;
	setCartVisible: (value: boolean) => void;
	showSizeAlert: number; // For effect on increment
	setShowSizeAlert: (value: number) => void;
	closeAll: () => void;
}

export const useUI = create<UIState>((set) => ({
	menuVisible: false,
	setMenuVisible: (value) => set({ menuVisible: value }),
	cartVisible: false,
	setCartVisible: (value) => set({ cartVisible: value }),
	showSizeAlert: 0,
	setShowSizeAlert: (value) => set({ showSizeAlert: value }),
	closeAll: () => set({ menuVisible: false, cartVisible: false, showSizeAlert: 0 }),
}));
