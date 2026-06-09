export const GENIUS_RETURNS_URL = 'https://front.geniusreturns.com.br/pages/default.aspx?alias=lojastorra';

export const FIND_STORE_URL = 'https://www.lojastorra.com.br/encontre-uma-loja';

const ASSETS_BASE = 'https://ozksgdmyrqcxcwhnbepg.supabase.co/storage/v1/object/public/assets/2527';

export const EXCHANGES_AND_RETURNS_IMAGES = {
	exchangePolicy: `${ASSETS_BASE}/9786e171-fc36-414c-9817-03784abe2de2`,
	returnPolicy: `${ASSETS_BASE}/7a632c2a-f576-4f14-a298-05ad35a5c50a`,
	modalClose: `${ASSETS_BASE}/68bcb6f0-04d0-491f-943c-5e4bc640bdb9`,
	storeSteps: [
		{
			src: `${ASSETS_BASE}/89119e05-dd8b-48d8-ab07-6a34c3ea073f`,
			alt: 'Passo 1',
			text: 'Garanta que o produto esteja sem uso e com etiqueta fixada.',
		},
		{
			src: `${ASSETS_BASE}/1ddacafa-1c94-49a8-83cd-4078008a08de`,
			alt: 'Passo 2',
			text: 'Vá até uma unidade da Torra de sua preferência.',
		},
		{
			src: `${ASSETS_BASE}/a0c95a8e-102d-433b-bf3c-740aa774abfc`,
			alt: 'Passo 3',
			text: 'Escolha os produtos novos para realizar a troca.',
		},
		{
			src: `${ASSETS_BASE}/4a397178-0ffd-4e65-9b2d-0e4db3a400b9`,
			alt: 'Passo 4',
			text: 'Vá até o caixa exclusivo de troca e pegue seu voucher.',
		},
		{
			src: `${ASSETS_BASE}/643ec0e7-bd11-48d2-9a3d-db2a3833acd2`,
			alt: 'Passo 5',
			text: 'Vá até o caixa com seus produtos para finalizar a compra.',
		},
	],
} as const;

export const BANNER_COMPRE_E_RETIRE_MOCK = {
	text: '<h1 style="text-align: center;"><span style="line-height: 45px; font-size: 46px!important; color: rgb(236, 240, 241); background-color: rgb(55, 55, 91);">Trocas e Devoluções</span></h1><p style="text-align: center;"><span style="font-size: 26px!important; color: rgb(236, 240, 241); background-color: rgb(55, 55, 91);">Na Lojas Torra a troca é facilitada!</span></p>',
	banner: 'https://assets.decocache.com/lojastorra-2/53d1fc0f-8c0e-4c0a-a608-02fd549ec332/1742417718065-b0632b97-34fc-4907-90e1-0523a4ad9477',
	bannerMobile:
		'https://assets.decocache.com/lojastorra-2/1f433005-0140-41d2-a032-ad17ffd42224/1742417719332-3a47c39f-6f0b-4f9a-b063-27e8fbdec72a',
	bannerAlt: 'Trocas e Devoluções',
} as const;

export const proseClassName =
	'[&_h3]:text-[18px] [&_h3]:font-extrabold [&_h3]:text-neutral-0 text-neutral-1 font-lato leading-[15px]';

export const actionButtonClassName =
	'btn group hover:bg-primary-700 items-center border-neutral-4 bg-primary-700 flex w-[216px] shrink-0 justify-center border px-4 py-3 text-white no-underline duration-300 ease-out hover:border-0 hover:text-white';
