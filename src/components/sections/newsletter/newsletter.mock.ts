import type { NewsletterProps } from './Newsletter';

/** Conteúdo espelhado do bloco `Newsletter - 01` em https://www.lojastorra.com.br/live/release */
export const NEWSLETTER_MOCK: NewsletterProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	newsletter: {
		title: 'Cadastre-se em nossa Newsletter',
		subtitle: 'Cadastre-se e receba promoções, novidades e ofertas exclusivas.',
	},
	app: {
		qrCode: 'https://assets.decocache.com/lojastorra-2/8ae55bd8-b082-42d3-9d7e-b38586ff21eb/1742417549242-babeeb39-f555-4711-8c0d-f15e013107a5',
		ios: {
			src: 'https://assets.decocache.com/lojastorra-2/f2c1d808-b458-44b8-8f6e-1929f11990a0/1742417548296-b8224053-096f-4c17-90ae-369c3bbeadcf',
			href: 'https://app.lojastorra.com.br/Jsk9/v5jrja93',
			alt: 'Baixar na app store',
		},
		android: {
			src: 'https://assets.decocache.com/lojastorra-2/b2c63458-f532-4e12-b7d6-bff891d302d7/1742417550178-aa5eb341-891f-45e8-a22a-ecebcf58a852',
			href: 'https://app.lojastorra.com.br/Jsk9/v5jrja93',
			alt: 'Disponível no google play',
		},
	},
};
