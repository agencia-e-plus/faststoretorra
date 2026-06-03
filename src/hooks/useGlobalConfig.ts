import { create } from 'zustand';
import { LogoSchema, type LogoProps } from '../components/ui/Logo';
import { ProductCardTimer, ProductCardTimerSchema } from '../components/common/product-card/timer';
import { ProductCardSeal, ProductCardSealSchema } from '../components/common/product-card/seal';
import { PaymentMethodConfig, PaymentMethodConfigSchema } from '../components/sections/product-details/payment-methods';
import { InstitutionalLink } from '../components/sections/institutional/menu/InstitutionalMenu';

export interface GlobalConfigProps {
	freeShippingTarget?: number;
	timers?: ProductCardTimer[];
	seals?: ProductCardSeal[];
	paymentMethodsConfigs: PaymentMethodConfig[];
	logo?: LogoProps;
	pixDiscount?: number;
	institutionalLinks?: InstitutionalLink[];
}

export interface GlobalConfigStateProps extends GlobalConfigProps {
	setState: (value: GlobalConfigProps) => void;
}

export const useGlobalConfig = create<GlobalConfigStateProps>((set) => ({
	freeShippingTarget: undefined,
	timers: undefined,
	seals: undefined,
	// TODO: Remover
	paymentMethodsConfigs: [
		{
			id: 'Pix',
			label: 'PIX',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/bbeb2ea4-cb1b-48c4-be40-16a5975cf487/1742417580860-805e6e89-05d2-4a6d-ad29-e7a4a16a1fe8',
				width: 43,
				height: 28,
				alt: 'PIX',
			},
			installmentText: '(3% OFF) **R$ {{billingIncrement}}**',
		},
		{
			id: 'Boleto',
			label: 'Boleto',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/889fda7e-65d1-4b5b-9a9c-b314d1239f2b/1742417582354-4cc5756f-2ef4-44fa-91d7-9963a367a7fd',
				width: 43,
				height: 28,
				alt: 'Boleto',
			},
			installmentText: '**R$ {{billingIncrement}}**',
		},
		{
			id: 'Ame',
			label: 'Ame',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/3f6a308b-e733-446b-903f-3b86f31dcbeb/1742417583734-a0495c69-0b22-4706-933b-5c7b635bc2fa',
				width: 43,
				height: 28,
				alt: 'Ame',
			},
			installmentText: '**5% Cashback**',
		},
		{
			id: 'Pic Pay',
			label: 'Pic Pay',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/e1693c77-471b-4e31-b878-8fb0184efeec/1742417584815-46c8b4b2-d8b9-48d4-8485-bc3d201b066b',
				width: 43,
				height: 28,
				alt: 'Pic Pay',
			},
			installmentText: '**R$ {{billingIncrement}}**',
		},
		{
			id: 'Cartão Torra',
			label: 'Cartão Torra',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/cdd4a528-7a20-4b2b-b5e4-f7603f32e568/1742417585779-b2d89748-f647-4e36-8380-3a913ad93172',
				width: 46,
				height: 30,
				alt: 'Cartão Torra',
			},
			installmentText: '**{{billingDuration}}x** de **R$ {{billingIncrement}}** sem juros',
		},
		{
			id: 'Cartão de Crédito',
			label: 'Cartão de Crédito',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/21910379-d234-4f4c-9c32-28da5fb94322/1742417586739-20d1c9f2-1508-423a-964c-5408a62faf5c',
				width: 46,
				height: 30,
				alt: 'Cartão de Crédito',
			},
			max: 2,
			installmentText: '**{{billingDuration}}x** de **R$ {{billingIncrement}}** sem juros',
		},
	],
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
