import type { InstitutionalBenefitsProps } from './InstitutionalBenefits';

const DEFAULT_SECTION_PROPS: InstitutionalBenefitsProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Conteúdo espelhado do bloco InstitutionalBenefits (Compre e Retire / release). */
export const INSTITUTIONAL_BENEFITS_MOCK: InstitutionalBenefitsProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	upperText: 'Vantagens',
	isPrimaryColor: true,
	title: 'Aproveite nossas vantagens',
	benefits: [
		{
			icon: 'Iphone',
			iconWidth: 48,
			iconHeight: 84,
			text: '<p><strong>Descontos especiais</strong></p><p><br>Baixe o APP Lojas Torra e ganhe 10% de desconto na sua primeira compra. Além de promoções e cupons de desconto exclusivos para o APP</p>',
		},
		{
			icon: 'DebitCard',
			iconWidth: 66,
			iconHeight: 60,
			text: '<p><strong>Compra rápida</strong></p><p><br>Tudo que você precisa, na palma da sua mão. Escolha os produtos e finalize a sua compra.</p>',
		},
		{
			icon: 'Sale',
			iconWidth: 60,
			iconHeight: 60,
			text: '<p><strong>Segurança na compra</strong></p><p><br>Evite o risco de comprar em sites duvidosos, garanta já o APP oficial da Lojas Torra.</p>',
		},
		{
			icon: 'Map',
			iconWidth: 61,
			iconHeight: 63,
			text: '<p><strong>Lista de desejos</strong></p><p><br>Acompanhe os produtos que você mais gostou. Não perca as melhores oportunidades.</p>',
		},
	],
};
