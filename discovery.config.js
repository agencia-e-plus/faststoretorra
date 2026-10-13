// CSV de redirects (de,para), lido por `redirects()` no start do dev e no build.
// Agora: `public/redirects.csv` no disco (o Next lê antes de existir servidor,
// e o CLI não copia `.csv` para o `public` gerado).
// Depois: preencha PATH_REDIRECTS_CSV_URL (ou REDIRECTS_CSV_URL) com uma URL HTTP
// para usar um arquivo externo no lugar do arquivo local.
// URLs absolutas da loja ou paths `/de,/para`. Não use o export da Deco (~15 mil
// linhas): o Next avisa acima de 1.000 redirects.
const PATH_REDIRECTS_CSV_URL = '';
const REDIRECTS_CSV_FILENAME = 'redirects.csv';

const REDIRECTS_CSV_HOST = 'www.lojastorra.com.br';
const REDIRECTS_CSV_MAX = 1000;
const REDIRECTS_UNSAFE_PATH = /[(){}:+?*]/;

function redirectsCsvUrl() {
	const fromEnv = typeof process !== 'undefined' && process.env && process.env.REDIRECTS_CSV_URL;
	if (typeof fromEnv === 'string' && fromEnv.trim()) return fromEnv.trim();
	return PATH_REDIRECTS_CSV_URL.trim();
}

function splitCsvLine(line) {
	const fields = [];
	let field = '';
	let inQuotes = false;
	for (let i = 0; i < line.length; i++) {
		const char = line[i];
		if (inQuotes) {
			if (char === '"') {
				if (line[i + 1] === '"') {
					field += '"';
					i++;
				} else inQuotes = false;
			} else field += char;
		} else if (char === '"') inQuotes = true;
		else if (char === ',') {
			fields.push(field);
			field = '';
		} else if (char !== '\r') field += char;
	}
	fields.push(field);
	return fields;
}

function toRedirectPath(raw) {
	const trimmed = raw.trim();
	if (!trimmed || trimmed.includes('{')) return null;

	let pathname = trimmed;
	if (!trimmed.startsWith('/')) {
		let url;
		try {
			url = new URL(trimmed);
		} catch {
			return null;
		}
		if (url.hostname === REDIRECTS_CSV_HOST) pathname = url.pathname || '/';
		else if (url.hostname.startsWith(REDIRECTS_CSV_HOST) && url.pathname === '/') {
			pathname = `/${url.hostname.slice(REDIRECTS_CSV_HOST.length)}`;
		} else if (url.pathname && url.pathname !== '/') pathname = url.pathname;
		else return null;
	}

	pathname = pathname.split('?')[0].split('#')[0];
	if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
	if (!pathname.startsWith('/') || /[#\s]/.test(pathname)) return null;
	return pathname;
}

function parseRedirectsCsv(text) {
	const redirects = [];
	const seen = new Set();
	let skipped = 0;
	const lines = text.split('\n');

	for (let index = 0; index < lines.length; index++) {
		const line = lines[index];
		if (!line.trim()) continue;
		const fields = splitCsvLine(line);
		const from = (fields[0] ?? '').trim();
		const to = (fields[1] ?? '').trim();
		const type = (fields[2] ?? '').trim();
		if (index === 0 && from.toLowerCase() === 'from') continue;

		const source = toRedirectPath(from);
		const destination = toRedirectPath(to);
		if (!source || !destination || source === destination) {
			skipped++;
			continue;
		}
		if (REDIRECTS_UNSAFE_PATH.test(source) || REDIRECTS_UNSAFE_PATH.test(destination)) {
			throw new Error(`[redirects] caminho com caractere especial do Next na linha ${index + 1}: ${source} → ${destination}`);
		}
		if (seen.has(source)) {
			skipped++;
			continue;
		}
		seen.add(source);
		redirects.push({ source, destination, permanent: type !== 'temporary' });
	}

	return { redirects, skipped };
}

function readLocalRedirectsCsv() {
	// Este arquivo entra no bundle do browser/middleware. Um require estático de
	// `node:fs` quebra esse build; o eval esconde o require do parser do webpack.
	// `redirects()` só roda no Node, quando o Next carrega o config.
	const nodeRequire = eval('require');
	const fs = nodeRequire('node:fs');
	const path = nodeRequire('node:path');
	const candidates = [
		path.resolve(__dirname, 'public', REDIRECTS_CSV_FILENAME),
		path.resolve(__dirname, '../../../public', REDIRECTS_CSV_FILENAME),
		path.resolve(process.cwd(), 'public', REDIRECTS_CSV_FILENAME),
		path.resolve(process.cwd(), '../public', REDIRECTS_CSV_FILENAME),
	];
	const file = candidates.find((candidate) => fs.existsSync(candidate));
	if (!file) {
		console.warn(`[redirects] public/${REDIRECTS_CSV_FILENAME} não encontrado. Tentativas: ${candidates.join(', ')}`);
		return '';
	}
	return fs.readFileSync(file, 'utf8');
}

async function loadRedirectsCsvText() {
	const url = redirectsCsvUrl();
	if (!url) return readLocalRedirectsCsv();

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`[redirects] CSV público ${url} respondeu HTTP ${response.status}`);
	}
	return response.text();
}

async function loadPublicCsvRedirects() {
	const text = await loadRedirectsCsvText();
	if (!text) return [];

	const source = redirectsCsvUrl() || `public/${REDIRECTS_CSV_FILENAME}`;
	const { redirects, skipped } = parseRedirectsCsv(text);
	if (redirects.length > REDIRECTS_CSV_MAX) {
		throw new Error(
			`[redirects] ${redirects.length} redirects em ${source}. O Next avisa acima de ${REDIRECTS_CSV_MAX} e cada um redireciona mesmo com a página no ar.`,
		);
	}

	console.log(`[redirects] ${redirects.length} redirect(s) de ${source} (${skipped} linha(s) ignorada(s)).`);
	return redirects;
}

const COMMERCE_STORE_ID = process.env.NEXT_PUBLIC_STORE_ID || 'torratorra';
const COMMERCE_ENVIRONMENT = 'vtexcommercestable';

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
		// Conta de comércio (catálogo, busca, sessão, login, promoções e clusters).
		// O CMS continua em `contentSource.project: torrafaststore`.
		// No WebOps, `NEXT_PUBLIC_STORE_ID` sobrescreve este fallback.
		storeId: COMMERCE_STORE_ID,
		workspace: 'master',
		environment: COMMERCE_ENVIRONMENT,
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
		pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho/p',
	},

	// Lighthouse CI
	lighthouse: {
		server: process.env.BASE_SITE_URL || 'http://localhost:3000',
		pages: {
			home: '/',
			pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho/p',
			collection: '/infantil',
		},
	},

	// E2E CI
	cypress: {
		pages: {
			home: '/',
			pdp: '/conjunto-moletom-bebe-estampa-raposa-com-capuz-marinho/p',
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
		const sortRedirects = Object.entries(LEGACY_SORTS).map(([legacy, canonical]) => ({
			source: '/:path*',
			has: [{ type: 'query', key: 'sort', value: legacy }],
			destination: `/:path*?sort=${canonical}`,
			permanent: true,
		}));

		// CSV público (PATH_REDIRECTS_CSV_URL). O Next avalia isto antes da página,
		// então a URL antiga redireciona mesmo quando ainda resolve um PLP/PDP. 308.
		// O sort legado fica na frente para continuar ganhando quando os dois casam.
		const csvRedirects = await loadPublicCsvRedirects();
		return [...sortRedirects, ...csvRedirects];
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
			// A busca em /api/intelligent-search ainda assina o priceToken na conta
			// antiga. Esta rota lê a conta de comércio (storeId) para o SKU clicado.
			{
				source: '/api/commerce-offer',
				destination: `https://${COMMERCE_STORE_ID}.${COMMERCE_ENVIRONMENT}.com.br/api/intelligent-search/v1/product-search/trade-policy/1`,
			},
		],
	}),
};
// build trigger
