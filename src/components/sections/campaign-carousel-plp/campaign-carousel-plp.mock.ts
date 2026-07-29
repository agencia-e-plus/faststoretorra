import type { CampaignCarouselPLPProps } from './campaign-carousel-plp.types';

export const CAMPAIGN_CAROUSEL_PLP_MOCK: CampaignCarouselPLPProps = {
	skipLazyLoadingSection: true,
	sectionProps: {},
	mode: '1920x350 | 570x650',
	groups: [
		{
			label: '/feminino',
			preload: true,
			interval: 8,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'url',
						urlRegex: '/feminino',
					},
				],
			},
			images: [
				{
					desktop:
						'https://assets.decocache.com/lojastorra-2/e1534ab1-ce9c-404b-b087-02f84e491171/1920x350px--full_middle-LP.jpg',
					mobile: 'https://assets.decocache.com/lojastorra-2/79d09b1d-ca8f-4473-aa30-1269fbb54cc8/570x650px-mobile-LP.jpg',
					alt: 'Tricôs L3P2',
					href: '/5584?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
					gaEvent: {
						promotionName: 'Tricos-fem_dpto-feminino_rotativo',
					},
					matcherConfig: {
						matchers: [
							{
								matcherType: 'date',
								end: '2026-05-11T02:59:00.000Z',
							},
						],
					},
				},
				{
					desktop:
						'https://decoims.com/lojastorra-2/01620a03-66ab-46bf-b8a6-da514ba4588d/1920x550px--Quintess-1-copiar.jpg',
					mobile: 'https://decoims.com/lojastorra-2/c65d4f55-2369-446c-9c23-f091c7cdfc6b/570x650px-mobile-Quintess-1.jpg',
					alt: 'Quintess a partir de R$49,99',
					href: '/quintess',
					gaEvent: {
						promotionName: 'quintess_dpto-feminino_rotativo',
					},
					matcherConfig: {
						matchers: [
							{
								matcherType: 'date',
								end: '2026-07-21T02:59:00.000Z',
							},
						],
					},
				},
				{
					desktop:
						'https://assets.decocache.com/lojastorra-2/382840ef-101b-4074-8992-8d784224f90f/1920x350px--full_middle.jpg',
					mobile: 'https://assets.decocache.com/lojastorra-2/84100578-39c8-45a0-a382-0045f55daea9/570x650px-mobile.jpg',
					alt: 'Jeans e Básicos a partir de 29,99',
					href: '/novidades?sort=release%3Adesc&filter.productClusterIds=4868&filter.genero=feminino&filter.category-1=jeans&filter.category-1=basicos',
					gaEvent: {
						promotionName: 'jeans-e-basicos_dpto-feminino_rotativo',
					},
					matcherConfig: {
						matchers: [
							{
								matcherType: 'date',
								end: '2026-07-11T02:59:00.000Z',
							},
						],
					},
				},
			],
		},
		{
			label: '/feminino/blusas',
			interval: 8,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'url',
						urlRegex: '/feminino/blusas',
					},
				],
			},
			images: [
				{
					desktop:
						'https://assets.decocache.com/lojastorra-2/9aa0d54b-072e-4297-8b1b-4199dfc4c197/1920x350px--full_middle-home.jpg',
					mobile: 'https://assets.decocache.com/lojastorra-2/b4401e52-fb34-4264-bbae-11e2ed9dd4af/570x650px-mobile-home.gif',
					alt: 'Blusas 2 peça',
					href: '/5684?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
					gaEvent: {
						promotionName: 'dep-blusas-fem_rotativo1',
					},
					matcherConfig: {
						matchers: [
							{
								matcherType: 'date',
								start: '2026-04-07T14:59:00.000Z',
								end: '2026-05-11T02:59:00.000Z',
							},
						],
					},
				},
			],
		},
	],
};
