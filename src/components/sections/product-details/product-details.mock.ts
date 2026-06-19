import type { ProductDetailsProps } from './product-details.types';
import { DEFAULT_SHIPPING_TEXTS } from './shipping-simulator/types';

/** Defaults espelhando `pages-productpage-ce4850591828.json` (bloco ProductDetails). */
export const PRODUCT_DETAILS_MOCK: ProductDetailsProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	pdpPriceBanners: [
		{
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2025-03-31T15:00:00.000Z',
						end: '2025-04-03T15:00:00.000Z',
					},
				],
			},
			title: 'Sua 1ª Compra mais barata no APP. Clique e descubra',
			url: 'https://app.lojastorra.com.br/Jsk9/hfuql1dp',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/9b307d4b-b860-40d2-9f0e-4988ecbbed09/489729601_9491892170918313_1602824488491861642_n.jpg',
				alt: 'Sua 1ª Compra mais barata no APP. Clique e descubra',
			},
		},
	],
	shippingTexts: DEFAULT_SHIPPING_TEXTS,
	shippingVariant: 'open',
	renderOnlyShipping: false,
};
