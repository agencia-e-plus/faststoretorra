import type { AppBenefitsProps } from './AppBenefits';

/** Bloco `site/sections/Content/AppBenefits.tsx`, página Live Shop. */
export const APP_BENEFITS_MOCK: AppBenefitsProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	benefits: [
		{
			icon: 'Gift',
			text: 'Sorteio Surpresa',
			iconWidth: 33,
			iconHeight: 37,
		},
		{
			icon: 'DiscountTag',
			text: 'Descontos Exclusivos ',
			iconWidth: 39,
			iconHeight: 39,
		},
		{
			icon: 'Person',
			text: 'Convidados Especiais',
			iconWidth: 40,
			iconHeight: 40,
		},
	],
};
