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
		storeId: process.env.NEXT_PUBLIC_STORE_ID || 'torrafaststore',
		workspace: 'master',
		environment: 'vtexcommercestable',
		hideUnavailableItems: true,
		incrementAddress: false,
		subDomainPrefix: ['faststore'],
	},

	// Default session
	session: {
		currency: {
			code: 'BRL',
			symbol: 'R$',
		},
		locale: 'pt-BR',
		channel: '{"salesChannel":1,"regionId":""}',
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
	storeUrl: 'https://faststore.lojastorra.com.br',
	secureSubdomain: 'https://faststore.lojastorra.com.br/',
	checkoutUrl: 'https://faststore.lojastorra.com.br/checkout',
	loginUrl: 'https://faststore.lojastorra.com.br/api/io/login',
	accountUrl: 'https://faststore.lojastorra.com.br/api/io/account',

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
		// https://developers.google.com/tag-platform/tag-manager/web#standard_web_page_installation,
		gtmContainerId: 'GTM-PGVW3R29',
	},

	experimental: {
		nodeVersion: 24,
		cypressVersion: 12,
		// Enables FastStore's getRedirect() on 404s (src/redirects/index.ts matcher);
		// without it the catch-all pages never consult our redirect table.
		enableRedirects: true,
	},

	vtexHeadlessCms: {
		webhookUrls: ['https://torrafaststore.myvtex.com/cms-releases/webhook-releases'],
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
