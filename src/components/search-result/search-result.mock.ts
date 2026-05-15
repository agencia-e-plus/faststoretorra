import type { SearchResultProps } from './SearchResult';

/** Defaults da seção PLP / busca (paridade com `Result` em lojastorra-2 `components/search/SearchResult.tsx`). */
export const SEARCH_RESULT_MOCK: SearchResultProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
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
