module.exports = {
	// Content Platform (FastStore v4). Schema/content push comes after build passes.
	contentSource: {
		type: 'cp',
		project: 'torrafaststore',
	},

	seo: {
		title: 'Lojas Torra',
		description: 'Lojas Torra',
		titleTemplate: '%s | Lojas Torra',
		author: 'Lojas Torra',
		plp: {
			titleTemplate: '%s',
			descriptionTemplate: '%s',
		},
		pdp: {
			titleTemplate: '%s',
			descriptionTemplate: '%s',
		},
	},

	// Theming
	theme: 'custom-theme',

	// Ecommerce Platform
	platform: 'vtex',

	// Platform specific configs for API
	api: {
		// Conta de catálogo/IS da loja (paridade com Deco/produção). O projeto CP/WebOps
		// continua em `contentSource.project: torrafaststore`.
		storeId: process.env.NEXT_PUBLIC_STORE_ID || 'torrafaststore',
		workspace: 'master',
		environment: 'vtexcommercestable',
		hideUnavailableItems: true,
		incrementAddress: false,
		subDomainPrefix: ['www'],
	},

	// Default session
	session: {
		currency: {
			code: 'BRL',
			symbol: 'R$',
		},
		locale: 'pt-BR',
		channel: '{"salesChannel":"1","regionId":""}',
		country: 'BRA',
		deliveryMode: null,
		addressType: null,
		postalCode: null,
		geoCoordinates: null,
		person: null,
	},

	cart: {
		id: '',
		items: [],
		messages: [],
		shouldSplitItem: true,
	},

	// Production URLs
	storeUrl: 'https://www.lojastorra.com.br',
	secureSubdomain: 'https://www.lojastorra.com.br/',
	checkoutUrl: 'https://www.lojastorra.com.br/checkout',
	loginUrl: 'https://www.lojastorra.com.br/api/io/login',
	accountUrl: 'https://www.lojastorra.com.br/api/io/account',

	previewRedirects: {
		home: '/',
		plp: '/infantil',
		search: '/s?q=Pitikinho',
		pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho-34171000547513/p',
	},

	// Lighthouse CI
	lighthouse: {
		server: process.env.BASE_SITE_URL || 'http://localhost:3000',
		pages: {
			home: '/',
			pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho-34171000547513/p',
			collection: '/infantil',
		},
	},

	// E2E CI
	cypress: {
		pages: {
			home: '/',
			pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho-34171000547513/p',
			collection: '/infantil',
			collection_filtered: '/infantil/?category-1=infantil&brand=Pitikinho&facets=category-1%2Cbrand%27',
			search: '/s?q=Pitikinho',
		},
		browser: 'electron',
	},

	analytics: {
		// Desliga o GTM padrão do starter (GTM-PGHZ95N). O container da loja
		// (GTM-PGVW3R29) entra atrasado via a seção ThirdPartyScripts.
		gtmContainerId: null,
	},

	experimental: {
		// Beasties (critical CSS) roda de forma síncrona em TODO render SSR/ISR e travava o
		// event loop em produção com PLPs de ~1.7MB (502/504 em massa). Manter desligado.
		optimizeCss: false,
		nodeVersion: 24,
		cypressVersion: 12,
		// Enables FastStore's getRedirect() on 404s (src/redirects/index.ts matcher);
		// without it the catch-all pages never consult our redirect table.
		enableRedirects: true,
		noindex: false,
		nofollow: false,
		noRobots: false,
	},

	vtexHeadlessCms: {
		webhookUrls: ['https://torrafaststore.myvtex.com/cms-releases/webhook-releases'],
	},

	// Normaliza o `sort` legado da VTEX (dois-pontos) -> formato do FastStore (underscore) no
	// SERVIDOR, via 308, antes de qualquer JS do cliente. URLs antigas indexadas/banners chegam
	// como `?sort=release%3Adesc`; um provider de busca eager do core parseia esse `sort` na
	// hidratação e o `@faststore/sdk` lança `Uknown sorting option release:desc` de forma
	// síncrona (React #423 -> "client-side exception"), derrubando a página em QUALQUER rota
	// (home, PLP, cluster). Como o parse do core roda antes de qualquer módulo da loja, não dá p/
	// prevenir no client sem flash -> resolvemos com um redirect no servidor: o browser já pede a
	// URL limpa e o core nunca vê o token inválido. 308 canoniza p/ SEO. Só cold loads / URLs
	// externas passam por aqui; navegação client-side (Link) não dispara redirects e já é coberta
	// pelo patch de history em `src/sdk/search/normalizeLegacySortParam.ts`.
	redirects: async () => {
		const LEGACY_SORTS = {
			'release:desc': 'release_desc',
			'price:desc': 'price_desc',
			'price:asc': 'price_asc',
			'orders:desc': 'orders_desc',
			'name:desc': 'name_desc',
			'name:asc': 'name_asc',
			'discount:desc': 'discount_desc',
			'score:desc': 'score_desc',
		};
		return Object.entries(LEGACY_SORTS).map(([legacy, canonical]) => ({
			source: '/:path*',
			has: [{ type: 'query', key: 'sort', value: legacy }],
			destination: `/:path*?sort=${canonical}`,
			permanent: true,
		}));
	},

	rewrites: async () => ({
		beforeFiles: [
			{
				source: '/sitemap.xml',
				destination: 'https://secure.lojastorra.com.br/sitemap.xml',
				locale: false,
			},
			{
				source: '/sitemap/:path*',
				destination: 'https://secure.lojastorra.com.br/sitemap/:path*',
				locale: false,
			},
			{
				source: '/.well-known/assetlinks.json',
				destination: '/assetlinks.json',
			},
			{
				source: '/.well-known/apple-app-site-association',
				destination: '/apple-app-site-association.txt',
			},
		],
	}),
};
