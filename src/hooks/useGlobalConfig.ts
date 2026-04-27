import { create } from 'zustand';
import { LogoSchema, type LogoProps } from '../components/ui/Logo';

export interface GlobalConfigProps {
	freeShippingTarget?: number;
	logo: LogoProps;
}

export interface GlobalConfigStateProps extends GlobalConfigProps {
	setState: (value: GlobalConfigProps) => void;
}

export const useGlobalConfig = create<GlobalConfigStateProps>((set) => ({
	freeShippingTarget: 60, // TODO: Set default value to undefined
	logo: {
		image: {
			src: 'https://torrafaststore.vtexassets.com/assets/vtex.file-manager-graphql/images/b7f2dfcc-c1e4-4363-9423-b04221fdec84___fa12cc6854d186856082e00c7d5997c5.png?width=154&aspect=true&quality=8',
			alt: 'Logo',
			width: 100,
			height: 48,
		},
		goToHome: true,
	},
	setState: (value) => set(value),
}));

export const GlobalConfigSchema: SchemaObject<GlobalConfigProps> = {
	type: 'object',
	properties: {
		freeShippingTarget: { type: 'number', title: 'Frete grátis', description: 'Valor mínimo para ativar o frete grátis' },
		logo: LogoSchema,
	},
};
