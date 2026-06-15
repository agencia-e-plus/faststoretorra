import type { SearchResultProps } from './SearchResult';

/** Defaults da seção PLP / busca (paridade com `Result` em lojastorra-2 `components/search/SearchResult.tsx`). */
export const SEARCH_RESULT_MOCK: SearchResultProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	// Em landing pages, preencha `searchProps` (ex.: coleção, busca avançada). Em PLPs, omita para usar a URL.
	searchProps: {
		type: 'cluster',
		clusterId: '5608',
		first: 24,
		sort: 'score_desc',
	},
	seals: [
		{
			position: 'top-left',
			label: 'Exemplo',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-01T03:00:00.000Z',
						end: '2026-08-10T03:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						id: '5608',
					},
				],
			},
		},
	],
	timers: [
		{
			start: '2226-05-14T16:00:00.000Z',
			end: '2027-07-15T03:00:00.000Z',
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2226-05-14T16:00:00.000Z',
						end: '2027-07-15T03:00:00.000Z',
					},
					{
						matcherType: 'url',
						urlRegex: '/*',
					},
				],
			},
			layout: {
				bgColor: '#b85656',
				textColor: '#39779d',
			},
			showInShelf: true,
			showInPDP: true,
		},
	],
	titlesSEOPLPs: [
		{
			label: '/feminino',
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '^/feminino$' }],
			},
			title: 'Roupas Femininas',
			description:
				'<p>Procurando por <strong>roupas femininas</strong> com qualidade, variedade, estilo e preço baixo? Nas Lojas Torra você encontra peças incríveis para todos os seus momentos, dos mais descontraídos aos mais ousados. São vestidos, camisetas, saias, calças jeans, croppeds, biquínis, tops fitness, shorts, regatas e muito mais, vem conferir!</p>',
		},
	],
	notFoundBanners: [
		{
			label: 'Feminino',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/4bf9fca0-a996-420a-bbad-c04f54918795/1742417827010-563ab279-99e4-4273-ad68-c209d7e3233d',
				alt: 'Mulher de conjunto de moletom verde',
				width: 140,
				height: 189,
			},
			link: { url: '/feminino' },
		},
		{
			label: 'Masculino',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/2a063acc-53c5-459c-9daa-8fe513dc1095/1742417828413-44ada12a-a629-4e63-9ca6-51e276300096',
				alt: 'Homem de camiseta preta do Batman ',
				width: 140,
				height: 189,
			},
			link: { url: '/masculino' },
		},
		{
			label: 'Infantil',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/7d0c9db9-c546-4b03-af9b-f8807dd50265/1742417829675-0eca9ebf-c13d-4884-9ade-4a247b2140e7',
				alt: 'Duas crianças felizes com jaqueta e vestido',
				width: 140,
				height: 189,
			},
			link: { url: '/infantil' },
		},
		{
			label: 'Plus Size',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/c1e287c8-c44f-4e7e-90c9-77393ae37375/1742417831160-37751727-8eac-4619-b4bc-1a4425f9fe77',
				alt: 'Homen e mulher plus size com roupas de tons terrosos',
				width: 140,
				height: 189,
			},
			link: { url: '/plus-size/feminino' },
		},
		{
			label: 'Moda Íntima',
			image: {
				src: 'https://assets.decocache.com/lojastorra-2/fe834f1c-6552-4e28-8f12-0b6715969821/1742417832525-2bb94c82-2087-4d0c-b31f-d31123955d71',
				alt: 'Homem e mulher com roupas íntimas sorrindo',
				width: 140,
				height: 189,
			},
			link: { url: '/moda-intima' },
		},
	],
	// filterSetup: [
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				isOpen: true,
	// 			},
	// 		],
	// 		label: 'Subcategorias',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/calcados',
	// 				notRender: false,
	// 				isOpen: true,
	// 			},
	// 			{
	// 				url: '/casa',
	// 				notRender: false,
	// 				isOpen: true,
	// 			},
	// 			{
	// 				url: '/*',
	// 				notRender: false,
	// 			},
	// 			{
	// 				url: '/feminino',
	// 				notRender: true,
	// 			},
	// 			{
	// 				url: '/masculino',
	// 			},
	// 			{
	// 				url: '/plus-size',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Categoria',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				notRender: true,
	// 			},
	// 			{
	// 				url: '/calcados',
	// 				isOpen: true,
	// 			},
	// 			{
	// 				url: '/casa',
	// 				isOpen: true,
	// 			},
	// 		],
	// 		label: 'Departamento',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 			{
	// 				url: '/casa/cortinas',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Tamanho',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Preço',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Cor',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 			{
	// 				url: '/feminino',
	// 				notRender: false,
	// 			},
	// 			{
	// 				url: '/masculino',
	// 				notRender: false,
	// 			},
	// 			{
	// 				url: '/casa',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Gênero',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Personagem',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Mangas',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Gola/Decote',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				notRender: false,
	// 			},
	// 		],
	// 		label: 'Modelo',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				notRender: true,
	// 				url: '/*',
	// 			},
	// 		],
	// 		label: 'Material',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Marcas',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Lavagem',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 				notRender: true,
	// 			},
	// 		],
	// 		label: 'Cintura',
	// 	},
	// 	{
	// 		config: [
	// 			{
	// 				url: '/*',
	// 			},
	// 			{
	// 				url: '/casa/cortinas',
	// 				notRender: false,
	// 			},
	// 		],
	// 		label: 'Medida',
	// 	},
	// ],
};
