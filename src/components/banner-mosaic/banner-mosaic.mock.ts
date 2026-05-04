import type { BannerMosaicProps } from './BannerMosaic';

/**
 * Conteúdo espelhado do mosaico "PARA OS PEQUENOS" na Home (Deco / live release — Lojas Torra).
 * Usado como `default` no schema e no preview do wrapper até o CMS VTEX estar preenchido com os mesmos campos.
 */
export const BANNER_MOSAIC_MOCK: BannerMosaicProps = {
	sectionProps: {},
	preload: true,
	titleOptions: {
		title: 'PARA OS PEQUENOS',
		mobile: {
			center: true,
			line: false,
			uppercase: false,
			size: 'Médio',
		},
		desktop: {
			center: true,
			line: false,
			uppercase: false,
			size: 'Grande',
		},
	},
	sliderOptions: {
		mode: '293x394 | 367x493',
		itemsPerDevice: { mobile: 2, tablet: 3, desktop: 4 },
		arrowControl: { type: 'v3' },
		dotsControl: {
			type: 'v1',
			hideControls: { mobile: false, desktop: true },
		},
		infinite: true,
		brightness: false,
		zoom: true,
		showAllButton: false,
		center: false,
		breathing: false,
		interval: 0,
		banners: [
			{
				desktop: 'https://assets.decocache.com/lojastorra-2/3b4a4a72-b323-4156-9b05-29a64ed828af/WEB---Meninas-Camisetas.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/118b6eb2-60f7-4ee8-98d6-1ee12667095f/WEB---Meninas-Camisetas.jpg',
				alt: 'Camisetas Menina (do 1 a 16 anos) - A partir de R$13,99',
				href: 'https://www.lojastorra.com.br/5459?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
				gaEvent: { promotionName: 'mosaico_pequenos_camisetas_menina', locationID: 'Banner_Carrossel' },
			},
			{
				desktop:
					'https://assets.decocache.com/lojastorra-2/d514fca7-f85c-4aa9-9d00-b2d2d2df55d0/WEB---Meninas-Shorts-e-Leggings.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/b178f47d-0a22-4b86-87fd-267c511829b5/WEB---Meninas-Shorts-e-Leggings.jpg',
				alt: 'Shorts e Leggings a partir de R$13,99 (do 1 a 16 anos)',
				href: 'https://www.lojastorra.com.br/5460?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
				gaEvent: { promotionName: 'mosaico_pequenos_shorts_leggings', locationID: 'Banner_Carrossel' },
			},
			{
				desktop: 'https://assets.decocache.com/lojastorra-2/cad84978-e509-494f-a8bf-071fb020836d/WEB---Meninas-Calca-Jeans.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/cfa27e3b-ea38-442f-98e8-2ccfacde57a2/WEB---Meninas-Calca-Jeans.jpg',
				alt: 'Calça Jeans a partir de R$69,99 (do 1 a 16 anos)',
				href: 'https://www.lojastorra.com.br/5461?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
				gaEvent: { promotionName: 'mosaico_pequenos_calca_jeans_menina', locationID: 'Banner_Carrossel' },
			},
			{
				desktop: 'https://assets.decocache.com/lojastorra-2/140c5087-4de4-4be9-926d-bc0d7e1c8580/WEB---Meninos-Camisetas.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/af094207-dcb4-4ecc-ae84-5bfce10c7f54/WEB---Meninos-Camisetas.jpg',
				alt: 'Camisetas menino',
				href: 'https://www.lojastorra.com.br/5463?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
				gaEvent: { promotionName: 'mosaico_pequenos_camisetas_menino', locationID: 'Banner_Carrossel' },
			},
			{
				desktop: 'https://assets.decocache.com/lojastorra-2/77961fc1-b945-4707-ba5c-bbda9aafafab/WEB---Meninos-Bermudas.jpg',
				mobile: 'https://assets.decocache.com/lojastorra-2/43929208-afb4-499c-a367-63794d29a3b2/WEB---Meninos-Bermudas.jpg',
				alt: 'Bermuda menino',
				href: 'https://www.lojastorra.com.br/5464?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
				gaEvent: { promotionName: 'mosaico_pequenos_bermudas_menino', locationID: 'Banner_Carrossel' },
			},
		],
	},
};
