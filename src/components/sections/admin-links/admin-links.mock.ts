import type { AdminLinksProps } from './AdminLinks';

/** Bloco Paragraph em `/innovation-panel` (Painel Inovação). */
export const ADMIN_LINKS_MOCK: AdminLinksProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	links: [
		{
			image: '/images/admin-links/t-shirt.png',
			category: 'Administrar',
			action: 'Busca de produtos',
			href: 'https://www.lojastorra.com.br/product-view-analysis',
			newTab: true,
		},
		{
			image: '/images/admin-links/seal-check.png',
			category: 'Administrar',
			action: 'Busca de Selos',
			href: 'https://www.lojastorra.com.br/dashboard/seals',
			newTab: true,
		},
		{
			image: '/images/admin-links/chat.png',
			category: 'Administrar',
			action: 'Painel BI',
			href: 'https://app.powerbi.com/links/l7Q2Js0NvH?ctid=c163f877-4db7-4659-b2af-684ee2705f31&pbi_source=linkShare',
			newTab: true,
		},
	],
};
