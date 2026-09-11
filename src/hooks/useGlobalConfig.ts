import { create } from 'zustand';
import { type LogoProps } from '../components/ui/Logo';
import { ProductCardTimer } from '../components/common/product-card/timer';
import { ProductCardSeal } from '../components/common/product-card/seal';
import { PaymentMethodConfig } from '../components/sections/product-details/payment-methods';
import { InstitutionalLink } from '../components/sections/institutional/menu/InstitutionalMenu';

export interface GlobalConfigProps {
	skipLazyLoadingSection?: boolean;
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
	setState: (value) =>
		set({
			...value,
			freeShippingTarget:
				value.freeShippingTarget === undefined || value.freeShippingTarget === ''
					? undefined
					: Number(value.freeShippingTarget),
			pixDiscount:
				value.pixDiscount === undefined || value.pixDiscount === '' ? undefined : Number(value.pixDiscount),
		}),
}));
