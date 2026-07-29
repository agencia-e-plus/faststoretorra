import type { BannerMosaicProps } from './BannerMosaic';

/**
 * Defaults para preview e CMS até o conteúdo VTEX estar preenchido.
 * Variantes com matcher de URL primeiro; a última não tem matcher (fallback em qualquer rota).
 * O export Deco original lista muitas páginas (`pages`); aqui só entram algumas variantes — acrescente as demais conforme o CMS.
 */
export const BANNER_MOSAIC_MOCK: BannerMosaicProps = {
	skipLazyLoadingSection: true,
	sectionProps: {},
	items: [
		{
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '/5582' }],
			},
			preload: false,
			titleOptions: {
				mobile: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
				desktop: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
			},
			sliderOptions: {
				mode: '285x125 | 350x150',
				itemsPerDevice: { mobile: 1, tablet: 3, desktop: 5 },
				arrowControl: { type: 'v4' },
				dotsControl: {
					type: 'v1',
					hideControls: { desktop: true },
				},
				infinite: true,
				brightness: false,
				zoom: true,
				breathing: false,
				banners: [
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/f6e42aa3-36dc-45cf-a61f-4892fc8110d7/feminino.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/6404337d-44af-4ff6-b995-0834c0348539/feminino.jpg',
						alt: 'Feminino',
						href: '/5582?sort=release%3Adesc&filter.productClusterIds=5582&filter.genero=feminino&page=1',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/b6c7afe5-25d5-4a77-8071-fa4a53fece25/Masculino.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/f2dd77e2-6888-47ad-9941-e58f797fb734/Masculino.jpg',
						alt: 'Masculino',
						href: '/5582?sort=release%3Adesc&filter.productClusterIds=5582&filter.genero=masculino&page=1',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/22c0647c-ee27-475b-8e23-ec9122f4b464/Infantil-Menina-(0-ao-16).jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/e6753419-8e72-44eb-bf5d-8b5ebcf405ba/Infantil-Menina-(0-ao-16).jpg',
						href: '/5582?sort=release%3Adesc&filter.productClusterIds=5582&filter.genero=menina&page=1',
						alt: 'Infantil Menina (0 ao 16)',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/ccf3329d-6466-43d2-b171-dfe64c1571bb/Infantil-Menino-(0-ao-16).jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/a9766478-840b-4a8d-8acc-fe90256f915d/Infantil-Menino-(0-ao-16).jpg',
						alt: 'Infantil Menino (0 ao 16)',
						href: '/5582?sort=release%3Adesc&filter.productClusterIds=5582&filter.genero=menino&page=1',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/17b3ca83-602c-44e8-8dab-cb5e155fab95/Praia.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/d4fdc710-2509-4f2e-9f36-a64f25453384/Praia.jpg',
						alt: 'Praia pra toda família',
						href: '/5260?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						gaEvent: { locationID: 'praia_coleçao5582' },
					},
				],
			},
		},
		{
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '/modatesteintima' }],
			},
			preload: false,
			titleOptions: {
				mobile: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
				desktop: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
			},
			sliderOptions: {
				mode: '400x280 | 400x280',
				itemsPerDevice: { mobile: 1, tablet: 3, desktop: 4 },
				arrowControl: { type: 'v4' },
				dotsControl: {
					type: 'v1',
					hideControls: { desktop: true },
				},
				infinite: true,
				brightness: false,
				zoom: true,
				breathing: false,
				banners: [
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/04fc8b6a-2098-472e-99be-238170d9fb38/sem-costura.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/8eac2790-3e14-4fb5-b8ae-ca1b7e13e7c2/sem-costura.jpg',
						href: '/3416?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						gaEvent: { promotionName: 'sem-costura-19,99_dpto-moda-intima1' },
						alt: 'Sem costura a partir de R$19,99',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/ffb8174b-eb05-4380-b778-1ccd5be4a3b0/Kits-e-Combos.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/62ed4c11-bcff-496c-89a4-7d6059977bda/Kits-e-Combos.jpg',
						href: '/kits-e-combos',
						gaEvent: { promotionName: 'kits-e-combos-9,99_dpto-moda-intima2' },
						alt: 'Kits de calcinhas, meias, tops, sutiãs, cuecas a partir de R$9,99',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/912a7376-0958-4078-8069-7a8caae733fc/Sutia.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/612a46df-1164-48d2-b6da-696b3498c194/Sutia.jpg',
						href: '/5349?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						gaEvent: { promotionName: 'sutia-17,99-calcinha-ate-9,99_dpto-moda-intima3' },
						alt: 'Sutiã - 17,99 - Calcinha até 9,99',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/7e3e455d-b703-4a2a-a36d-6f3feec23b97/praia.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/7e3e455d-b703-4a2a-a36d-6f3feec23b97/praia.jpg',
						href: '/5260?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						alt: 'Praia a apartir de 9,99',
						gaEvent: { promotionName: 'praia_dpto-moda-intima4' },
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/56dce9f5-ad7c-4e5c-91de-c0cb867533b0/Sutia-e-calcinha-(1).jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/03866d90-da90-417e-85be-ee500be84c35/Sutia-e-calcinha-(1).jpg',
						alt: 'Sutiã por 17,99 e calcinha até 9,99',
						gaEvent: { promotionName: 'sutiaecalcinha_campanhalingerie_ret1' },
						href: '/5349?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/2b2668ef-aec4-4439-895f-1307843619b8/Plus-Size_.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/2b2668ef-aec4-4439-895f-1307843619b8/Plus-Size_.jpg',
						href: '/moda-intima/feminino-plus-size-moda-intima?sort=release%3Adesc&filter.category-1=moda-intima&filter.category-2=feminino-plus-size-moda-intima&filter.subcategorias=calcinhas&filter.subcategorias=sutias&filter.subcategorias=tops&filter.subcategorias=kit-calcinhas&page=1',
						alt: 'Lingerie Plus size a partir de 24,99',
						gaEvent: { promotionName: 'plussize_campanhalingerie_ret2' },
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/6a2c34bd-51e1-4a7d-ae03-c6b8574984b8/Sensual_.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/71e7db13-7fd4-4ba5-93cd-2b0401dea958/Sensual_.jpg',
						href: '/4943?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						alt: 'Sensual a partir 19,99',
						gaEvent: { promotionName: 'sensual_campanhalingerie_ret3' },
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/b67ce0d4-4072-4a8a-ac5a-4b9b1ab3ed51/Sem-costura.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/6384a2f4-d5bf-4c09-b82f-758838f10928/Sem-costura.jpg',
						href: '/3416?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
						alt: 'Sem costura a partir 19,99',
						gaEvent: { promotionName: 'semcostura_campanhalingerie_ret4' },
					},
				],
			},
		},
		{
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '/feminino' }],
			},
			preload: false,
			titleOptions: {
				mobile: {
					center: false,
					line: false,
					uppercase: false,
					size: 'Médio',
				},
				desktop: {
					center: false,
					line: false,
					uppercase: false,
					size: 'Médio',
				},
			},
			sliderOptions: {
				mode: '293x394 | 367x493',
				itemsPerDevice: { mobile: 2, tablet: 3, desktop: 4 },
				arrowControl: { type: 'v2' },
				dotsControl: {
					type: 'v1',
					hideControls: { desktop: true },
				},
				infinite: true,
				brightness: false,
				zoom: false,
				breathing: false,
				center: true,
				banners: [
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/f51405ca-face-4491-aeb0-2c704d49a1b9/1_moletons.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/aea1e642-21eb-4832-8f8f-a629ff4700d4/1_moletons.jpg',
						alt: 'Moletons a partir de R$59,99',
						gaEvent: { promotionName: 'Moletons-fem_dpto-feminino_retangulo' },
						href: '/5586?O=OrderByReleaseDateDESC&PS=36&map=productClusterIds&page=1&sort=release%3Adesc',
					},
					{
						desktop: 'https://assets.decocache.com/lojastorra-2/fe4f45da-89a6-4385-ac01-555c29a13698/2.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/fe4f45da-89a6-4385-ac01-555c29a13698/2.jpg',
						alt: 'Casacos e jaquetas a partir de R$69,99',
						gaEvent: { promotionName: 'casacosejaquetas-fem_dpto-feminino_retangulo' },
						href: '/5585?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/fac81289-e64f-4518-9e3b-40a000d4f068/670x900px---biotipo.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/eba3d60e-bac8-45c2-aa24-36b11062dc1b/670x900px---biotipo.jpg',
						alt: 'Biotipo Tam 36 ao 50 a partir de 139,99 ',
						gaEvent: { promotionName: 'biotipo_dpto-feminino_retangulo' },
						href: '/jeans?sort=release%3Adesc&filter.c=jeans&filter.genero=feminino&filter.brand=biotipo&page=1',
						target: false,
						title: 'DO 36 AO 50',
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/fd014f39-8303-47ff-a7a5-dbb2d5002ed7/670x900px---sawary.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/dd2587e4-0aae-486b-ad0d-17613b50d38f/670x900px---sawary.jpg',
						alt: 'Sawary Tam 34 ao 54 a partir de 139,99 ',
						gaEvent: { promotionName: 'sawary_dpto-feminino_retangulo' },
						target: false,
						title: 'DO 34 AO 54',
						href: '/jeans?sort=release%3Adesc&filter.c=jeans&filter.genero=feminino&filter.brand=sawary&page=1',
					},
				],
			},
		},
		{
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '/infantil' }],
			},
			preload: false,
			titleOptions: {
				mobile: {
					center: false,
					line: false,
					uppercase: false,
					size: 'Médio',
				},
				desktop: {
					center: false,
					line: false,
					uppercase: false,
					size: 'Médio',
				},
			},
			sliderOptions: {
				mode: '293x394 | 367x493',
				itemsPerDevice: { mobile: 2, tablet: 3, desktop: 3 },
				arrowControl: { type: 'v1' },
				dotsControl: {
					type: 'v1',
					hideControls: { desktop: true },
				},
				infinite: true,
				brightness: false,
				zoom: false,
				breathing: false,
				center: true,
				banners: [
					{
						desktop: 'https://assets.decocache.com/lojastorra-2/4c7b4f5f-818a-481f-b3fa-b1c5af293da8/1.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/4c7b4f5f-818a-481f-b3fa-b1c5af293da8/1.jpg',
						alt: 'Moletons a partir de R$29,99',
						gaEvent: { promotionName: 'moletom_dpto-infantil_retangulo' },
						href: '/5458?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
					},
					{
						desktop: 'https://assets.decocache.com/lojastorra-2/843f1e43-8be8-4a2c-97ae-b2d8c300dd6e/3.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/c2a48555-a367-4026-8e1d-9da57c72a2bf/3.jpg',
						alt: 'Básicos e Jeans a partir de R$19,99',
						gaEvent: { promotionName: 'basicosejeans_dpto-infantil_retangulo' },
						href: '/novidades?sort=release%3Adesc&filter.productClusterIds=4868&filter.category-1=jeans&filter.category-1=basicos&filter.genero=menina&filter.genero=menino',
					},
					{
						desktop: 'https://assets.decocache.com/lojastorra-2/43878f90-0b3e-485e-b8e3-4c47df5797ca/2.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/c252d1ae-5238-46b5-bddb-2dcfbe4eb277/2.jpg',
						alt: 'Conjunto a partir de R$24,99',
						gaEvent: { promotionName: 'conjuntos_dpto-infantil_retangulo' },
						href: '/infantil?sort=release%3Adesc&filter.category-1=infantil&filter.subcategorias=conjuntos&page=1',
					},
				],
			},
		},
		{
			preload: true,
			titleOptions: {
				title: 'Fique por Dentro',
				mobile: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
				desktop: {
					center: true,
					line: false,
					uppercase: true,
					size: 'Grande',
				},
			},
			sliderOptions: {
				mode: '400x280 | 400x280',
				itemsPerDevice: { mobile: 1, tablet: 3, desktop: 3 },
				arrowControl: { type: 'v4' },
				dotsControl: { type: 'v1' },
				infinite: true,
				brightness: false,
				zoom: false,
				breathing: false,
				banners: [
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/43fa1829-80fb-4d6c-9188-b6925f70b661/tendencias.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/1665e6a4-95ed-411b-98b9-3a48deea6429/tendencias.jpg',
						alt: 'Tendências de moda: as peças mais desejadas do momento, reunidas em um só lugar pra você',
						href: '/tendencias-de-moda',
						gaEvent: { promotionName: 'tendencias-de-moda_fiquepordentro_home' },
					},
					{
						desktop:
							'https://deco-sites-assets.s3.sa-east-1.amazonaws.com/lojastorra-2/25784eed-1fbf-4f12-99f4-53e1aa5a1ae2/app-mobile.jpg',
						mobile: 'https://deco-sites-assets.s3.sa-east-1.amazonaws.com/lojastorra-2/25784eed-1fbf-4f12-99f4-53e1aa5a1ae2/app-mobile.jpg',
						alt: 'Baixe o APP Torra',
						href: '/app-torra?is_retargeting=true&source_caller=ui&shortlink=6o8muno3&c=Baixe%20o%20App%20-%20Home%20Inferior&pid=QR_code&deep_link_value=torratorra%3A%2F%2F&af_xp=qr',
						gaEvent: { promotionName: 'baixe-o-app_fiquepordentro_home' },
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/9483a305-188e-4ac4-b39e-685a47df75d7/blog.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/9483a305-188e-4ac4-b39e-685a47df75d7/blog.jpg',
						alt: 'BLOG TORRA',
						href: 'https://blog.lojastorra.com.br/',
						gaEvent: { promotionName: 'blog_fiquepordentro_home' },
					},
					{
						desktop:
							'https://assets.decocache.com/lojastorra-2/f741417c-73be-4434-a690-70ef38484824/frete---199.jpg',
						mobile: 'https://assets.decocache.com/lojastorra-2/f741417c-73be-4434-a690-70ef38484824/frete---199.jpg',
						alt: 'Frete grátis a partir de R$ 199,99. Exceto itens da categ. Casa',
						href: '/app-torra?is_retargeting=true&source_caller=ui&shortlink=6o8muno3&c=Baixe%20o%20App%20-%20Home%20Inferior&pid=QR_code&deep_link_value=torratorra%3A%2F%2F&af_xp=qr',
						gaEvent: { promotionName: 'fretegratis_fiquepordentro_home' },
					},
				],
			},
		},
	],
};
