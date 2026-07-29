import type { BannerSliderProps } from './BannerSlider';

/** Conteúdo espelhado de `banner-slider-src.mock` (sliderOptions do bloco Deco), para preview local. */
export const BANNER_SLIDER_MOCK: BannerSliderProps = {
	skipLazyLoadingSection: true,
	sectionProps: {},
	mode: '1920x350 | 570x650',
	preload: true,
	interval: 8,
	infinite: true,
	banners: [
		{
			desktop:
				'https://assets.decocache.com/lojastorra-2/ea4cc633-9598-4d69-b451-cfc0bcc49373/1920x350px--full_middle.jpg',
			mobile: 'https://assets.decocache.com/lojastorra-2/d0f66528-42d5-4a28-807b-6afd6cb68114/570x650px-mobile.jpg',
			gaEvent: {
				promotionName: 'cama-quentinha_home_full1',
				locationID: 'Top_Full_Banner',
			},
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-27T11:59:00.000Z',
						end: '2026-05-04T11:59:00.000Z',
					},
				],
			},
			alt: 'Cama quentinha a partir de R$ 19,99',
			target: false,
			href: '/5712?O=OrderByReleaseDateDESC&PS=36&map=productClusterIds&page=1&sort=release%3Adesc',
		},
		{
			desktop: 'https://assets.decocache.com/lojastorra-2/b21eec7f-3ff6-4180-9730-170aff9b9f0b/1920x350px-.jpg',
			mobile: 'https://assets.decocache.com/lojastorra-2/81bb3a58-6b51-4f73-9311-75c2d04e0d04/570x650px-mob.jpg',
			gaEvent: {
				promotionName: 'moletons-essenciais_home_full2',
				locationID: 'Top_Full_Banner',
			},
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2025-10-27T11:59:00.000Z',
						end: '2025-10-27T11:58:00.000Z',
					},
				],
			},
			alt: 'SPACE',
			target: false,
			href: '/5319?sort=release%3Adesc&filter.productClusterIds=5319&page=1',
		},
		{
			desktop:
				'https://decoims.com/lojastorra-2/98a4a0b4-bf0a-4049-9048-45f8e113532f/1920x350px--full_middle.jpg',
			mobile: 'https://decoims.com/lojastorra-2/e429eb36-75de-4fce-86c1-e441cd5027dc/570x650px-mobile.jpg',
			gaEvent: {
				promotionName: 'achadinhos-para-casa_home_full1',
				locationID: 'Top_Full_Banner',
			},
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-04T11:59:00.000Z',
						end: '2026-05-11T11:59:00.000Z',
					},
				],
			},
			alt: 'Achadinhos para casa a partir de R$9,99',
			target: false,
			href: 'https://www.lojastorra.com.br/5723?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
		},
	],
};
