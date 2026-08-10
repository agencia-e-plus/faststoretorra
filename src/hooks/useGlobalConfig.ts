import { create } from 'zustand';
import { LogoSchema, type LogoProps } from '../components/ui/Logo';
import { ProductCardTimer, ProductCardTimerSchema } from '../components/common/product-card/timer';
import { ProductCardSeal, ProductCardSealSchema } from '../components/common/product-card/seal';
import { PaymentMethodConfig, PaymentMethodConfigSchema } from '../components/sections/product-details/payment-methods';
import { InstitutionalLink } from '../components/sections/institutional/menu/InstitutionalMenu';

export interface GlobalConfigProps {
	freeShippingTarget?: number | string;
	timers?: ProductCardTimer[];
	seals?: ProductCardSeal[];
	paymentMethodsConfigs: PaymentMethodConfig[];
	logo?: LogoProps;
	pixDiscount?: number | string;
	institutionalLinks?: InstitutionalLink[];
}

export interface GlobalConfigStateProps extends Omit<GlobalConfigProps, 'freeShippingTarget' | 'pixDiscount'> {
	freeShippingTarget?: number;
	pixDiscount?: number;
	setState: (value: GlobalConfigProps) => void;
}

export const useGlobalConfig = create<GlobalConfigStateProps>((set) => ({
	freeShippingTarget: undefined,
	timers: undefined,
	seals: undefined,
	paymentMethodsConfigs: [],
	logo: undefined,
	pixDiscount: 0,
	institutionalLinks: [
		{
			url: '/institucional/quem-somos',
			label: 'Quem Somos',
		},
		{
			url: '/institucional/fale-conosco',
			label: 'Fale Conosco',
		},
		{
			url: '/institucional/trocas-e-devolucoes',
			label: 'Trocas e Devoluções',
		},
		{
			url: '/institucional/politica-de-pagamento',
			label: 'Política de Pagamento',
		},
		{
			url: '/institucional/politica-de-entrega',
			label: 'Política de Entrega',
		},
		{
			url: '/institucional/politica-de-privacidade',
			label: 'Política de Privacidade',
		},
		{
			url: '/institucional/regulamentos-promocionais',
			label: 'Regulamentos Promocionais',
		},
	],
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
		timers: { type: 'array', title: 'Cronômetros', items: ProductCardTimerSchema },
		seals: { type: 'array', title: 'Selos', items: ProductCardSealSchema },
		paymentMethodsConfigs: {
			type: 'array',
			title: 'Configurações de métodos de pagamento',
			items: PaymentMethodConfigSchema,
		},
		logo: LogoSchema,
		pixDiscount: {
			type: 'number',
			title: 'Desconto no Pix',
			description: 'Deixe vazio para desativar o desconto no Pix',
		},
	},
};
