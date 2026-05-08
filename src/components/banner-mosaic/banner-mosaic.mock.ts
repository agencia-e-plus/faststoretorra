import type { BannerMosaicProps } from './BannerMosaic';

/**
 * Conteúdo espelhado da seção "Fique por Dentro" (Deco — Lojas Torra).
 * Extraído de `banner-mosaic-src.mock.ts`. Usado como `default` no schema e no preview do wrapper até o CMS VTEX estar preenchido com os mesmos campos.
 */
export const BANNER_MOSAIC_MOCK: BannerMosaicProps = {
	sectionProps: {},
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
		arrowControl: {
			type: 'v4',
		},
		dotsControl: {
			type: 'v1',
		},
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
				gaEvent: {
					promotionName: 'tendencias-de-moda_fiquepordentro_home',
				},
			},
			{
				desktop:
					'https://deco-sites-assets.s3.sa-east-1.amazonaws.com/lojastorra-2/25784eed-1fbf-4f12-99f4-53e1aa5a1ae2/app-mobile.jpg',
				mobile: 'https://deco-sites-assets.s3.sa-east-1.amazonaws.com/lojastorra-2/25784eed-1fbf-4f12-99f4-53e1aa5a1ae2/app-mobile.jpg',
				alt: 'Baixe o APP Torra',
				href: '/app-torra?is_retargeting=true&source_caller=ui&shortlink=6o8muno3&c=Baixe%20o%20App%20-%20Home%20Inferior&pid=QR_code&deep_link_value=torratorra%3A%2F%2F&af_xp=qr',
				gaEvent: {
					promotionName: 'baixe-o-app_fiquepordentro_home',
				},
			},
			{
				desktop: 'https://assets.decocache.com/lojastorra-2/9483a305-188e-4ac4-b39e-685a47df75d7/blog.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/9483a305-188e-4ac4-b39e-685a47df75d7/blog.jpg',
				alt: 'BLOG TORRA',
				href: 'https://blog.lojastorra.com.br/',
				gaEvent: {
					promotionName: 'blog_fiquepordentro_home',
				},
			},
			{
				desktop:
					'https://assets.decocache.com/lojastorra-2/f741417c-73be-4434-a690-70ef38484824/frete---199.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/f741417c-73be-4434-a690-70ef38484824/frete---199.jpg',
				alt: 'Frete grátis a partir de R$ 199,99. Exceto itens da categ. Casa',
				href: '/app-torra?is_retargeting=true&source_caller=ui&shortlink=6o8muno3&c=Baixe%20o%20App%20-%20Home%20Inferior&pid=QR_code&deep_link_value=torratorra%3A%2F%2F&af_xp=qr',
				gaEvent: {
					promotionName: 'fretegratis_fiquepordentro_home',
				},
			},
		],
	},
};
