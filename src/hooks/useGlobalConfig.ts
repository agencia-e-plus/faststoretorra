import { create } from 'zustand';
import { LogoProps } from '../components/ui/Logo';

interface GlobalConfigProps {
	freeShippingTarget: number | undefined;
	setFreeShippingTarget: (value: number) => void;
	logo: LogoProps;
	setLogo: (value: LogoProps) => void;
}

export const useGlobalConfig = create<GlobalConfigProps>((set) => ({
	freeShippingTarget: 60,
	setFreeShippingTarget: (value) => set({ freeShippingTarget: value }),
	logo: {
		image: {
			src: 'https://torrafaststore.vtexassets.com/assets/vtex.file-manager-graphql/images/b7f2dfcc-c1e4-4363-9423-b04221fdec84___fa12cc6854d186856082e00c7d5997c5.png?width=154&aspect=true&quality=8',
			alt: 'Logo',
			width: 100,
			height: 48,
		},
		goToHome: true,
	},
	setLogo: (value) => set({ logo: value }),
}));
