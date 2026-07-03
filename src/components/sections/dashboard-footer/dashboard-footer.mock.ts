import type { DashboardFooterProps } from './DashboardFooter';

/** Rodapé das páginas `/dashboard/*` — conteúdo de `pages-Dashboard - Selos` (Deco release). */
export const DASHBOARD_FOOTER_MOCK: DashboardFooterProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	text: 'Copyright © 2024, Lojas Torra. Todos os direitos reservados.',
	socialNetworkImages: [
		{
			image: {
				alt: 'Icone instagram',
				src: 'https://assets.decocache.com/lojastorra-2/edb08cfe-2729-482b-858a-3967ae36fd39/1742417912319-ef99b22d-c0b9-4390-bed8-9f61a31b4239',
				width: 26,
				height: 26,
			},
			url: 'https://www.instagram.com/lojastorra',
		},
		{
			url: 'https://www.facebook.com/LojasTorra',
			image: {
				alt: 'Facebook',
				src: 'https://assets.decocache.com/lojastorra-2/dbc117e7-64f1-44a4-bac1-ecf0fcc012b7/1742417913490-e4fa9444-d60d-4415-82f0-a0a7d1c75a24',
				width: 35,
				height: 21,
			},
		},
		{
			url: 'https://www.youtube.com/channel/UCmR9GomJR7Cs-PTipnDdseg',
			image: {
				alt: 'Youtube icone',
				src: 'https://assets.decocache.com/lojastorra-2/1cebd412-c911-4b4b-b0af-2c1c8c88cd92/1742417914698-cb0b7462-387f-4bba-a676-ce55c181bdd7',
				width: 26,
				height: 26,
			},
		},
		{
			url: 'https://www.linkedin.com/company/lojastorra?originalSubdomain=br',
			image: {
				alt: 'Icone Linkedin',
				src: 'https://assets.decocache.com/lojastorra-2/c9c271d7-cc18-441d-a1cd-b6c5e3ee980c/1742417915871-5fb8ccbb-e743-4241-8caf-b9f63adb237d',
				width: 35,
				height: 21,
			},
		},
	],
};
