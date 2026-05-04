import type { BannerMosaicProps } from './BannerMosaic';

/**
 * Conteúdo espelhado do mosaico de dois banners no meio da Home (Deco / live release — Lojas Torra).
 * Extraído de `banner-mosaic-dois-banners.mock.ts`. Usado como `default` no schema e no preview do wrapper até o CMS VTEX estar preenchido com os mesmos campos.
 */
export const BANNER_MOSAIC_MOCK: BannerMosaicProps = {
	sectionProps: {},
	preload: true,
	titleOptions: {
		mobile: {
			center: false,
			line: false,
			uppercase: false,
			size: 'Médio',
		},
		desktop: {
			center: true,
			line: false,
			uppercase: false,
			size: 'Médio',
		},
	},
	sliderOptions: {
		mode: '400x280 | 400x280',
		itemsPerDevice: { mobile: 1, tablet: 3, desktop: 2 },
		arrowControl: {
			type: 'v2',
			hideControls: {
				desktop: true,
				mobile: false,
			},
		},
		dotsControl: {
			type: 'v1',
			hideControls: {
				mobile: false,
				desktop: true,
			},
		},
		infinite: true,
		brightness: false,
		zoom: false,
		breathing: false,
		banners: [
			{
				desktop: 'https://decoims.com/lojastorra-2/49e2ece9-6541-4859-9214-4e3fdc7aebe6/quintess-home-middle-1.jpg',
				mobile: 'https://decoims.com/lojastorra-2/fdfa1607-2ea1-4099-9db6-df68ea7a449c/quintess-home-middle-1.jpg',
				alt: 'Quintess a partir de R$49,99',
				href: '/quintess',
				gaEvent: { promotionName: 'quintess_home_middle1' },
			},
			{
				desktop: 'https://decoims.com/lojastorra-2/6e33e053-f0f6-476c-a2f9-dd355e88ac11/Marguerite-home-middle-2.jpg',
				mobile: 'https://decoims.com/lojastorra-2/2154a95f-6675-42f4-be07-8ea3b7b3e742/Marguerite-home-middle-2.jpg',
				alt: 'Marguerite a partir de R$39,99',
				href: '/marguerite',
				gaEvent: { promotionName: 'marguerite_middle_home2' },
			},
		],
	},
};
