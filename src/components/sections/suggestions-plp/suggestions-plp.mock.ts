import type { SuggestionsPLPProps } from './suggestions-plp.types';

export const SUGGESTIONS_PLP_MOCK: SuggestionsPLPProps = {
	sectionProps: {},
	groups: [
		{
			label: '/feminino',
			matcherConfig: {
				matchers: [
					{
						matcherType: 'url',
						urlRegex: '/feminino',
					},
				],
			},
			suggestions: [
				{ href: '/feminino/moletons', title: 'Moletons' },
				{ href: '/feminino/casacos-e-jaquetas', title: 'Casacos e Jaquetas' },
				{ href: '/feminino/blusas', title: 'Blusas' },
				{ href: '/feminino/vestidos-e-macacoes', title: 'Vestidos e Macacões' },
				{ href: '/feminino/moda-praia', title: 'Moda Praia' },
			],
		},
		{
			label: '/masculino',
			matcherConfig: {
				matchers: [
					{
						matcherType: 'url',
						urlRegex: '/masculino',
					},
				],
			},
			suggestions: [
				{ href: '/masculino/camisas', title: 'Camisas' },
				{ href: '/masculino/casacos-e-jaquetas', title: 'Casacos e Jaquetas' },
				{ href: '/masculino/moletons', title: 'Moletons' },
				{ href: '/masculino/polos', title: 'Polos' },
				{ href: '/masculino/calcas', title: 'Calças' },
			],
		},
	],
};
