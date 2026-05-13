import type { ProductShelfProps } from './ProductShelf';

/** Conteúdo espelhado do bloco Deco `site/sections/Product/ProductShelf.tsx` (release). */
export const PRODUCT_SHELF_MOCK: ProductShelfProps = {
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
	timers: [
		{
			start: '2026-04-01T03:00:00.000Z',
			end: '2026-08-10T03:00:00.000Z',
			showInShelf: true,
			showInPDP: true,
			layout: {
				textColor: '#1A9C6D',
				bgColor: '#ff0000',
			},
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-01T03:00:00.000Z',
						end: '2026-08-10T03:00:00.000Z',
					},
				],
			},
		},
	],
	seals: [
		{
			position: 'top-left',
			label: 'Teste',
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-01T03:00:00.000Z',
						end: '2026-08-10T03:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						id: '5608',
					},
				],
			},
		},
	],
	searchProps: {
		type: 'cluster',
		clusterId: '5608',
		first: 9,
		sort: 'release_desc',
	},
};
