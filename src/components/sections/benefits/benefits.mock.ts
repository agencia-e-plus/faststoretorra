import type { BenefitsProps } from './Benefits';

/** Conteúdo espelhado do bloco `Benefits - 01` em https://www.lojastorra.com.br/live/release (home `/`). */
export const BENEFITS_MOCK: BenefitsProps = {
	skipLazyLoadingSection: true,
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	interval: 2,
	benefits: [
		{
			icon: 'FreeShipping',
			title: 'FRETE GRÁTIS*',
			label: ['Acima de R$ 199,99 (Sul e Sudeste)', 'Exceto categ. Casa'],
			width: '35',
			height: '20',
		},
		{
			icon: 'Card',
			title: 'ATÉ 10X SEM JUROS*',
			label: ['Com o Cartão Torra'],
			width: '27',
			height: '20',
		},
		{
			icon: 'Discount',
			title: 'COMPRE, RETIRE NA LOJA',
			label: ['Rápido, grátis e fácil: compre', 'no site e retire na Loja Torra.'],
			width: '27.8',
			height: '29',
		},
		{
			icon: 'DownloadApp',
			title: 'BAIXE O APP',
			label: ['Ganhe 10% OFF', 'Válido na 1ª Compra*'],
			width: '20',
			height: '30',
			link: 'https://www.lojastorra.com.br/app-torra',
		},
	],
};
