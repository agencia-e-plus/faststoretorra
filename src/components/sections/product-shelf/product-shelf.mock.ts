import type { ProductShelfProps } from './ProductShelf';

/** Conteúdo espelhado do bloco Deco `site/sections/Product/ProductShelf.tsx` (release). */
export const PRODUCT_SHELF_MOCK: ProductShelfProps = {
	skipLazyLoadingSection: true,
	sectionProps: {
		mobile: { marginTop: '32px', marginBottom: '0px' },
		desktop: { marginTop: '16px', marginBottom: '0px' },
	},
	title: 'NOVIDADES OUTONO INVERNO',
	seeMore: {
		description: 'Ver tudo',
		href: '/5608?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1',
	},
	itemListId: 'novidades-outono-inverno_home_bottom',
	itemListName: 'Novidades Outono Inverno Home Button',
	searchProps: {
		type: 'cluster',
		clusterId: '5608',
		first: 9,
		sort: 'release_desc',
	},
};
