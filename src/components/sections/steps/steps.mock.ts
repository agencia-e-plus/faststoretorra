import type { StepsProps } from './Steps';

const DEFAULT_SECTION_PROPS: StepsProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Conteúdo espelhado do bloco Steps (Compre e Retire / release). */
export const STEPS_MOCK: StepsProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	upperText: 'Compre e Retire',
	title: 'Compre no Site ou APP e Retire na Loja',
	description: 'Veja com é fácil, confira o passo a passo abaixo:',
	steps: [
		{
			icon: 'Trolley',
			title: 'Escolha seus produtos',
			iconWidth: 57,
			iconHeight: 61,
			description: '<p>Escolha o produto que</p><p>você achou a sua cara.</p>',
		},
		{
			icon: 'Delivery',
			title: 'Informe uma região',
			iconWidth: 64,
			iconHeight: 36,
			description: '<p>Digite o seu CEP e nós iremos mostrar</p><p>as lojas mais próximas de você.</p>',
		},
		{
			icon: 'Map',
			title: 'Escolha sua loja',
			iconWidth: 56,
			iconHeight: 58,
			description: '<p>Agora é só escolher a loja</p><p>onde deseja retirar o produto!</p>',
		},
		{
			icon: 'Checked',
			title: 'Feche seu pedido e aguarde a confirmação',
			iconWidth: 50,
			iconHeight: 50,
			description:
				'<p>Quando estiver tudo certo para a retirada,</p><p>nós te avisaremos para retirar seu produto.</p>',
		},
		{
			icon: 'Wishlist',
			title: 'Retire seu produto',
			iconWidth: 50,
			iconHeight: 50,
			description: '<p>Aproveite e qualquer</p><p>dúvida só chamar.</p>',
		},
	],
};
