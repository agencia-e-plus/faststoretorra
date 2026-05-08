import { create } from 'zustand';
import { LogoSchema, type LogoProps } from '../components/ui/Logo';

export interface GlobalConfigProps {
	freeShippingTarget?: number;
	logo?: LogoProps;
}

export interface GlobalConfigStateProps extends GlobalConfigProps {
	setState: (value: GlobalConfigProps) => void;
}

export const useGlobalConfig = create<GlobalConfigStateProps>((set) => ({
	freeShippingTarget: undefined,
	logo: undefined,
	setState: (value) => set(value),
}));

export const GlobalConfigSchema: SchemaObject<GlobalConfigProps> = {
	type: 'object',
	title: 'Global Config - Lojas Torra',
	properties: {
		freeShippingTarget: {
			type: 'number',
			title: 'Frete grátis',
			description: 'Valor mínimo para ativar o frete grátis',
		},
		logo: LogoSchema,
	},
};
