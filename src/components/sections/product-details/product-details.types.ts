import type { SectionProps } from '../../ui/Section';
import { PDPPriceBannerProps } from './ProductDetailsInfo';

export interface ProductDetailsPaymentMethodVisual {
	title: string;
	image: { src: string; width?: number; height?: number };
	priceFormat: string;
}

export interface ProductDetailsProps {
	sectionProps: SectionProps;
	pdpPriceBanners: PDPPriceBannerProps[];
}
