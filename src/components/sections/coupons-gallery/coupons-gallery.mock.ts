import type { CouponsGalleryProps } from './CouponsGallery';

const DEFAULT_SECTION_PROPS: CouponsGalleryProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Conteúdo espelhado do bloco CouponsGallery (página /cupons-torra / release). */
export const COUPONS_GALLERY_MOCK: CouponsGalleryProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	content:
		'<p>“Informamos que a Lojas Torra disponibiliza aos seus clientes cupons de desconto através da página (https://www.lojastorra.com.br/cupons-torra) para que possam utilizar em suas compras exclusivamente no site. Ressaltamos que os cupons não são cumulativos com outras eventuais promoções disponíveis de acordo com o período de campanhas específicas já divulgadas. Alertamos que os cupons de descontos para serem usados no nosso site são apenas os divulgados pela Lojas Torra, não possuímos parceria com terceiros”.</p>',
	coupons: [
		{
			title: '<p><strong>10%OFF na primeira compra</strong></p>',
			coupon: 'APP10',
			images: {
				mobile: '/images/coupons-gallery/01_mobile.png',
				desktop: '/images/coupons-gallery/01_desktop.png',
			},
			description: 'Limitado à uma compra por CPF.',
			restrictions: [
				'Oferta não cumulativa.',
				'Oferta válida apenas para 1ª compra.',
				'Válido apenas para produtos não remarcados.',
				'Válido até 31/01/2027',
			],
			selectLink: 'Opção de Copiar',
		},
		{
			title: '<p><strong>5%OFF na primeira compra</strong></p>',
			coupon: 'BEMVINDO5',
			images: {
				mobile: '/images/coupons-gallery/02_mobile.png',
				desktop: '/images/coupons-gallery/02_desktop.png',
			},
			description: 'Limitado à uma compra por CPF.',
			restrictions: [
				'Oferta não cumulativa.',
				'Oferta válida apenas para 1ª compra.',
				'Válido apenas para produtos não remarcados.',
				'Válido até 31/01/2027',
			],
			selectLink: 'Opção de Copiar',
		},
		{
			title: '<p><strong>10%OFF na primeira compra</strong></p><p>compra para pedidos acima de R$99,00</p>',
			coupon: 'BEMVINDO10',
			images: {
				mobile: '/images/coupons-gallery/03_mobile.png',
				desktop: '/images/coupons-gallery/03_desktop.png',
			},
			description: 'Limitado à uma compra por CPF.',
			restrictions: [
				'Oferta não cumulativa.',
				'Oferta válida apenas para 1ª compra.',
				'Válido apenas para produtos não remarcados.',
				'Válido até 31/01/2027',
			],
			selectLink: 'Opção de Copiar',
		},
		{
			title: '<p><strong>15%OFF em compras </strong></p><p>acima de R$350,00</p>',
			coupon: 'TORRA15',
			images: {
				mobile: '/images/coupons-gallery/04_mobile.png',
				desktop: '/images/coupons-gallery/04_desktop.png',
			},
			description: 'Limitado à uma compra por CPF.',
			restrictions: [
				'Oferta não cumulativa.',
				'Oferta válida apenas para 1ª compra.',
				'Válido apenas para produtos não remarcados.',
				'Válido até 31/01/2027',
			],
			selectLink: 'Opção de Copiar',
		},
		{
			title: '<p><strong>20%OFF em compras </strong></p><p>acima de R$450,00</p>',
			coupon: '20DESCONTO',
			images: {
				mobile: '/images/coupons-gallery/05_mobile.png',
				desktop: '/images/coupons-gallery/05_desktop.png',
			},
			description: 'Limitado à uma compra por CPF.',
			restrictions: [
				'Oferta não cumulativa.',
				'Oferta válida apenas para 1ª compra.',
				'Válido apenas para produtos não remarcados',
				'Válido até 31/01/2027',
			],
			selectLink: 'Opção de Copiar',
		},
	],
};
