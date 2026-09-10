import type { BannerShelfProps } from './BannerShelf';

/** Bloco Deco `BannerShelf - Home` (lojastorra-2). */
export const BANNER_SHELF_MOCK: BannerShelfProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	title: 'Oportunidade para você',
	desktopSrc:
		'https://assets.decocache.com/lojastorra-2/8bc87859-bd02-4893-bfae-540d168a52b7/1742418616534-372caa1d-173d-48d4-9a26-e43681f78449',
	mobileSrc:
		'https://assets.decocache.com/lojastorra-2/7fe3ecca-ba39-493a-be9e-26e202eda3d1/1742418615061-1643e0c9-0e52-4da5-bb22-04951d26974e',
	alt: 'Acessórios até 60% off',
	href: '/acessorios',
	searchProps: {
		type: 'advanced',
		term: 'camisa',
		first: 6,
		sort: 'price_desc',
	},
	itemListId: 'banner_shelf_home',
	itemListName: 'Oportunidade para você',
};
