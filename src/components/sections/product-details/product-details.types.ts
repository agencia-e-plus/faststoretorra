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
	//
	imagesOneToFour: boolean;
	imagesFiveToEightRender: boolean;
	//
	// paymentMethodsButtonText: string;
	// renderOnlyShipping?: boolean;
	// similarsVariantions?: boolean;
	// shippingVariant?: 'open' | 'closed';
	// descriptionVariant?: 'default' | 'alt';
}
