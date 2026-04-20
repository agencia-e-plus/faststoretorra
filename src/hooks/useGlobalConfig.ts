import { create } from 'zustand';

interface GlobalConfigProps {
	freeShippingTarget: number | undefined;
	setFreeShippingTarget: (value: number) => void;
}

export const useGlobalConfig = create<GlobalConfigProps>((set) => ({
	freeShippingTarget: 60,
	setFreeShippingTarget: (value) => set({ freeShippingTarget: value }),
}));
