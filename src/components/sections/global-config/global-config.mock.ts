import type { GlobalConfigProps } from '../../../hooks/useGlobalConfig';

/** Bloco `site/sections/Global/Config.tsx`, dados reais de produção (selos) + defaults locais. */
export const GLOBAL_CONFIG_MOCK: GlobalConfigProps = {
	freeShippingTarget: undefined,
	timers: undefined,
	seals: [
		{
			label: 'Outlet',
			bgColor: '#000000',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2025-11-03T12:00:00.000Z',
						end: '2025-11-17T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5349',
					},
				],
			},
		},
		{
			label: 'Liquidação 🔥',
			bgColor: '#940000',
			bgTransparent: false,
			color: '#ffffff',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-02-14T03:01:00.000Z',
						end: '2026-03-02T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '165',
					},
				],
			},
		},
		{
			label: 'Oferta Black 🔥',
			bgColor: '#000000',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2025-11-27T13:00:00.000Z',
						end: '2025-12-01T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5413',
					},
				],
			},
		},
		{
			label: 'Retire em Loja ',
			bgColor: '#181945',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3284',
					},
				],
			},
		},
		{
			label: 'Sem Costura',
			bgColor: '#f47787',
			color: '#ffffff',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5267',
					},
				],
			},
		},
		{
			label: 'Com Linho',
			bgColor: '#ffffff',
			bgTransparent: false,
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3418',
					},
				],
			},
		},
		{
			label: 'Com Linho',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3418',
					},
				],
			},
		},
		{
			label: 'Canelado',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3413',
					},
				],
			},
		},
		{
			label: 'Canelado',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3413',
					},
				],
			},
		},
		{
			label: 'Bordado',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3412',
					},
				],
			},
		},
		{
			label: 'Brilho',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3417',
					},
				],
			},
		},
		{
			label: 'Brilho',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3417',
					},
				],
			},
		},
		{
			label: 'Algodão Premium',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3985',
					},
				],
			},
		},
		{
			label: 'Algodão Premium',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3985',
					},
				],
			},
		},
		{
			label: 'Texturizado',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3419',
					},
				],
			},
		},
		{
			label: 'Texturizado',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3419',
					},
				],
			},
		},
		{
			label: 'Dupla Face',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3466',
					},
				],
			},
		},
		{
			label: 'Dupla Face',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3466',
					},
				],
			},
		},
		{
			label: 'Poliamida',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3469',
					},
				],
			},
		},
		{
			label: 'Poliamida',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3469',
					},
				],
			},
		},
		{
			label: 'Suplex',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '4470',
					},
				],
			},
		},
		{
			label: 'Suplex',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '4470',
					},
				],
			},
		},
		{
			label: 'Felpado',
			bgColor: '#ffffff',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3415',
					},
				],
			},
		},
		{
			label: 'Felpado',
			bgColor: '#ebebeb',
			color: '#000000',
			position: 'bottom-right',
			showInShelf: false,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3415',
					},
				],
			},
		},
		{
			label: 'Outlet',
			bgColor: '#ff4e00',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: false,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '165',
					},
				],
			},
		},
		{
			label: 'Blackout',
			bgColor: '#ff4e00',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5034',
					},
				],
			},
		},
		{
			label: 'Proteção UV ☀',
			bgColor: '#181945',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3346',
					},
				],
			},
		},
		{
			label: 'Exclusivo site',
			bgColor: '#181945',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5273',
					},
				],
			},
		},
		{
			label: 'Térmica ☀',
			bgColor: '#181945',
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5026',
					},
				],
			},
		},
		{
			label: 'Algodão Peruano',
			bgColor: '#ff4e00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5159',
					},
				],
			},
		},
		{
			label: 'Queridinhos Torra ❤',
			bgColor: '#6e65ec',
			color: '#ffffff',
			position: 'bottom-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2024-09-04T03:01:00.000Z',
						end: '2024-09-05T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '3224',
					},
				],
			},
		},
		{
			label: 'Sacolinha de Natal',
			image: 'https://assets.decocache.com/lojastorra-2/ca2019a2-df96-4ef2-ab99-851b258f09cf/1742418613734-b2b741d1-f805-4378-83e8-e6644474bab8',
			bgColor: '#8bc49b',
			color: '#ff5000',
			showInShelf: false,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2023-10-23T02:59:00.000Z',
						end: '2023-11-27T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '1666',
					},
				],
			},
		},
		{
			label: 'Ampla',
			bgColor: '#ffffff',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3722',
					},
				],
			},
		},
		{
			label: 'Oficial NBA',
			bgColor: '#000000',
			color: '#ffffff',
			position: 'bottom-right',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '3727',
					},
				],
			},
		},
		{
			label: '2° por 9,99',
			bgColor: '#ff4e00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5015',
					},
				],
			},
		},
		{
			label: "Kit's",
			bgColor: '#ff4e00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5546',
					},
				],
			},
		},
		{
			label: 'Leve 5 Pague 4',
			bgColor: '#ff4e00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5234',
					},
				],
			},
		},
		{
			label: 'Prove com IA 💫',
			bgColor: '#ff4e00',
			bgTransparent: true,
			color: '#b8b2b2',
			position: 'top-left',
			showInShelf: false,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-08T13:00:00.000Z',
						end: '2027-04-08T13:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5687',
					},
				],
			},
		},
		{
			label: '3ª Peça Grátis',
			bgColor: '#ff4e00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5061',
					},
				],
			},
		},
		{
			label: 'Especial Lar',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-03-23T12:00:00.000Z',
						end: '2026-04-07T12:00:00.000Z',
					},
				],
			},
		},
		{
			label: 'Leve 4 | Pague 3',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-03-23T12:00:00.000Z',
						end: '2026-03-30T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5635',
					},
				],
			},
		},
		{
			label: 'Leve 4 | Pague 3',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-03-23T12:00:00.000Z',
						end: '2026-03-30T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5651',
					},
				],
			},
		},
		{
			label: '3ª Peça Grátis',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-06T12:00:00.000Z',
						end: '2026-05-11T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5584',
					},
				],
			},
		},
		{
			label: '2ª peça R$19,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-06T12:00:00.000Z',
						end: '2026-05-11T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5579',
					},
				],
			},
		},
		{
			label: '2ª peça R$29,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-06T12:00:00.000Z',
						end: '2026-05-11T12:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5580',
					},
				],
			},
		},
		{
			label: '2ª peça R$29,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5432',
					},
				],
			},
		},
		{
			label: '2ª peça R$7,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5631',
					},
				],
			},
		},
		{
			label: '2ª peça R$12,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5632',
					},
				],
			},
		},
		{
			label: '2ª peça 20%OFF',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-04T12:00:00.000Z',
						end: '2026-05-06T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5728',
					},
				],
			},
		},
		{
			label: '🥰',
			bgColor: '#f53d00',
			bgTransparent: true,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5683',
					},
				],
			},
		},
		{
			label: 'Tá em Alta',
			image: 'https://assets.decocache.com/lojastorra-2/583b4181-5cfa-44de-a675-2cf8f696227b/EM-ALTA-SELO.svg',
			size: '95x30',
			bgTransparent: true,
			position: 'bottom-left',
			showInShelf: true,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-07T13:00:00.000Z',
						end: '2027-01-01T13:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5688',
					},
				],
			},
		},
		{
			label: 'Biotipo',
			image: 'https://assets.decocache.com/lojastorra-2/7738ae3f-0a74-4f1c-8541-6ac8dd26003d/Biotipo-selo.svg',
			size: '95x30',
			bgTransparent: true,
			position: 'bottom-left',
			showInShelf: false,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5714',
					},
				],
			},
		},
		{
			label: 'Sawary',
			image: 'https://assets.decocache.com/lojastorra-2/7cf30a15-a95a-429f-b83d-c1b8208d473c/Ativo-20.png',
			size: '95x30',
			bgTransparent: true,
			position: 'bottom-left',
			showInShelf: false,
			showInPDP: false,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'cluster',
						value: '5715',
					},
				],
			},
		},
		{
			label: '2ª peça R$9,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-11T12:00:00.000Z',
						end: '2026-06-15T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5736',
					},
				],
			},
		},
		{
			label: '2ª peça R$19,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-11T12:00:00.000Z',
						end: '2026-06-15T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5735',
					},
					{
						matcherType: 'cluster',
						value: '5737',
					},
				],
			},
		},
		{
			label: '2ª peça R$29,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-11T12:00:00.000Z',
						end: '2026-06-15T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5738',
					},
				],
			},
		},
		{
			label: '2ª peça R$9,99',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-05-11T12:00:00.000Z',
						end: '2026-06-15T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5739',
					},
				],
			},
		},
		{
			label: 'Oferta Especial',
			bgColor: '#e81111',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-06-05T12:00:00.000Z',
						end: '2026-06-08T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5772',
					},
				],
			},
		},
		{
			label: '2ª Peça 50% OFF',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-06-15T12:00:00.000Z',
						end: '2026-06-22T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '5781',
					},
				],
			},
		},
		{
			label: '10% OFF na 2ª Peça',
			bgColor: '#f53d00',
			bgTransparent: false,
			color: '#ffffff',
			position: 'top-left',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-06-15T12:00:00.000Z',
						end: '2026-06-22T02:59:00.000Z',
					},
					{
						matcherType: 'cluster',
						value: '165',
					},
				],
			},
		},
	],
	paymentMethodsConfigs: [
		{
			methodId: 'Pix',
			label: 'PIX',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/bbeb2ea4-cb1b-48c4-be40-16a5975cf487/1742417580860-805e6e89-05d2-4a6d-ad29-e7a4a16a1fe8',
				width: 43,
				height: 28,
				alt: 'PIX',
			},
			installmentText: '(3% OFF) **R$ {{billingIncrement}}**',
		},
		{
			methodId: 'Boleto',
			label: 'Boleto',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/889fda7e-65d1-4b5b-9a9c-b314d1239f2b/1742417582354-4cc5756f-2ef4-44fa-91d7-9963a367a7fd',
				width: 43,
				height: 28,
				alt: 'Boleto',
			},
			installmentText: '**R$ {{billingIncrement}}**',
		},
		{
			methodId: 'Ame',
			label: 'Ame',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/3f6a308b-e733-446b-903f-3b86f31dcbeb/1742417583734-a0495c69-0b22-4706-933b-5c7b635bc2fa',
				width: 43,
				height: 28,
				alt: 'Ame',
			},
			installmentText: '**5% Cashback**',
		},
		{
			methodId: 'Pic Pay',
			label: 'Pic Pay',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/e1693c77-471b-4e31-b878-8fb0184efeec/1742417584815-46c8b4b2-d8b9-48d4-8485-bc3d201b066b',
				width: 43,
				height: 28,
				alt: 'Pic Pay',
			},
			installmentText: '**R$ {{billingIncrement}}**',
		},
		{
			methodId: 'Cartão Torra',
			label: 'Cartão Torra',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/cdd4a528-7a20-4b2b-b5e4-f7603f32e568/1742417585779-b2d89748-f647-4e36-8380-3a913ad93172',
				width: 46,
				height: 30,
				alt: 'Cartão Torra',
			},
			installmentText: '**{{billingDuration}}x** de **R$ {{billingIncrement}}** sem juros',
		},
		{
			methodId: 'Cartão de Crédito',
			label: 'Cartão de Crédito',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/21910379-d234-4f4c-9c32-28da5fb94322/1742417586739-20d1c9f2-1508-423a-964c-5408a62faf5c',
				width: 46,
				height: 30,
				alt: 'Cartão de Crédito',
			},
			max: 2,
			installmentText: '**{{billingDuration}}x** de **R$ {{billingIncrement}}** sem juros',
		},
	],
	logo: undefined,
	pixDiscount: 0,
	institutionalLinks: [
		{
			url: '/institucional/quem-somos',
			label: 'Quem Somos',
		},
		{
			url: '/institucional/fale-conosco',
			label: 'Fale Conosco',
		},
		{
			url: '/institucional/trocas-e-devolucoes',
			label: 'Trocas e Devoluções',
		},
		{
			url: '/institucional/politica-de-pagamento',
			label: 'Política de Pagamento',
		},
		{
			url: '/institucional/politica-de-entrega',
			label: 'Política de Entrega',
		},
		{
			url: '/institucional/politica-de-privacidade',
			label: 'Política de Privacidade',
		},
		{
			url: '/institucional/regulamentos-promocionais',
			label: 'Regulamentos Promocionais',
		},
	],
};
