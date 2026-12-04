import type { SectionProps } from '../../ui/Section';
import { PDPPriceBannerProps } from './ProductDetailsInfo';
import type { ShippingTexts } from './shipping-simulator/types';
import type { FreeShippingNoticeConfig } from './shipping-simulator/free-shipping';

export interface ProductDetailsPaymentMethodVisual {
	title: string;
	image: { src: string; width?: number; height?: number };
	priceFormat: string;
}

export interface ProductDetailsProps {
	sectionProps: SectionProps;
	pdpPriceBanners: PDPPriceBannerProps[];
	shippingTexts?: ShippingTexts;
	shippingVariant?: 'open' | 'closed';
	renderOnlyShipping?: boolean;
	/** Aviso de frete grátis no simulador de frete (só layout v2). */
	freeShippingNotice?: FreeShippingNoticeConfig;
	layoutVersion?: 'v1' | 'v2';
	/** % de visitantes sorteados para o layout v2 (0/vazio = teste desligado). */
	abTestV2Traffic?: number;
	/** When false, hides the low-stock tip on the size selector. Default true. */
	showLowStockQuantity?: boolean;
	/**
	 * Exclusive upper bound for the low-stock tip (1…LOW_STOCK_THRESHOLD).
	 * Default matches `LOW_STOCK_THRESHOLD` (10).
	 */
	lowStockThreshold?: number;
}
