/**
 * One-off migration: convert the production Deco-native site (deco-sites/lojastorra-2)
 * pages into the FastStore `.deco/blocks` format this repo's Deco CMS adapter consumes.
 *
 * The FastStore sections were rebuilt with DIFFERENT prop schemas than their Deco-native
 * counterparts, so this is not a passthrough — each supported section has a bespoke prop
 * transformer below. Sections without a transformer (no FastStore equivalent, or not yet
 * mapped) are DROPPED (best-effort conversion, agreed with the team).
 *
 * Two page kinds are emitted, both as FastStore `landingPage` documents (the content type
 * the `/[slug]` catch-all resolves):
 *   - PLP landing pages: any page that resolves to a `SearchResult` section (the grid).
 *   - Content pages: pages in TARGET_CONTENT_PATHS (institutional / campaign pages that
 *     have no PLP grid). These are an explicit allowlist so re-running never pulls in the
 *     hundreds of unrelated / test / duplicate pages that also lack a SearchResult.
 *
 * Section references are resolved before transforming: `Rendering/Lazy` wrappers, named
 * block refs (`Novidades SearchResult`, `MenuArticle - 01`, ...), page-level `variants{}`
 * and section-level `multivariate/section.ts` are all unwrapped to the real leaf section.
 *
 * Usage:  LOJASTORRA2_BLOCKS_DIR=../lojastorra-2/.deco/blocks bun scripts/deco/import-lojastorra2.ts
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SRC_DIR =
	process.env.LOJASTORRA2_BLOCKS_DIR ?? path.resolve(import.meta.dirname, '../../../lojastorra-2/.deco/blocks');
const OUT_DIR = path.resolve(import.meta.dirname, '../../.deco/blocks');

const DEFAULT_MARGINS = {
	desktop: { marginTop: '0px', marginBottom: '0px' },
	mobile: { marginTop: '0px', marginBottom: '0px' },
};
const DM = DEFAULT_MARGINS;

// Institutional / campaign pages that have no PLP grid. Imported as content pages even
// though they resolve no SearchResult. Everything else still requires a SearchResult.
const TARGET_CONTENT_PATHS = new Set<string>([
	'/novidades',
	'/outono-inverno',
	'/ferias-de-julho',
	'/tendencias-de-moda',
	'/cupons-torra',
	'/black-friday-lojas-torra',
	'/app-torra',
	'/institucional/quem-somos',
	'/institucional/fale-conosco',
	'/institucional/trocas-e-devolucoes',
	'/institucional/politica-de-pagamento',
	'/institucional/politica-de-entrega',
	'/institucional/politica-de-privacidade',
	'/institucional/regulamentos-promocionais',
	'/encontre-uma-loja',
	'/relatorio-de-transparencia',
	'/termo-de-uso',
	'/mundo-torra',
	'/live-shop',
	'/live-shop-videos',
	'/regulamento-natal',
	'/clique-e-retire',
	'/cupons-e-promocoes-torra',
	'/institucional/cupons-pesquisa',
	'/grupo-whatsapp',
	'/regulamento-dia-das-criancas',
	'/clube-torra',
	'/dashboard/seals',
	'/product-view-analysis',
]);

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => v !== null && typeof v === 'object' && !Array.isArray(v);
const asArray = (v: unknown): Rec[] => (Array.isArray(v) ? (v as Rec[]) : []);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);

// A Deco matcher string (`/feminino/*`, `/feminino`, `*`) → FastStore matcherConfig.
// Accepts a raw string, a matcher object (`{ matcher }`), or anything else (→ match-all).
// An empty/`*` matcher becomes a match-all (empty matchers array).
function matcherConfig(raw: unknown): Rec {
	const value = typeof raw === 'string' ? raw : isRec(raw) && typeof raw.matcher === 'string' ? raw.matcher : '';
	const cleaned = value
		.replace(/\/\*+$/, '')
		.replace(/^\*+$/, '')
		.trim();
	if (!cleaned) return { matchers: [] };
	return { matchers: [{ matcherType: 'url', urlRegex: cleaned }] };
}

// `release:desc` → `release_desc` (FastStore uses underscores).
const mapSort = (s: unknown): string => (typeof s === 'string' && s ? s.replace(/:/g, '_') : 'release_desc');

// Parse a TorraBanner `mode` preset (`1920x150 | 500x150`) into desktop/mobile widths.
function parseModeWidths(mode: unknown): { desktop: number; mobile: number } {
	const m = /(\d+)x\d+\s*\|\s*(\d+)x\d+/.exec(typeof mode === 'string' ? mode : '');
	return m ? { desktop: Number(m[1]), mobile: Number(m[2]) } : { desktop: 1920, mobile: 570 };
}

// Resolve a section reference to its real leaf section, unwrapping every indirection Deco
// uses: `Rendering/Lazy` wrappers, section-level `multivariate/section.ts`, and named block
// refs (a bare `{ __resolveType: "<Name>" }` where `<Name>` is not a `path/like/one`, loaded
// from the sibling block file). Returns null when the ref dead-ends (dropped).
function resolveSection(sec: unknown, blocksByName: Map<string, Rec>, depth = 0): Rec | null {
	if (depth > 12 || !isRec(sec)) return isRec(sec) ? sec : null;
	const rt = sec.__resolveType;
	if (typeof rt !== 'string') return sec;

	if (rt.includes('Rendering/Lazy')) {
		const inner = sec.section ?? (Array.isArray(sec.sections) ? sec.sections[0] : null);
		return resolveSection(inner, blocksByName, depth + 1);
	}
	if (rt === 'website/flags/multivariate/section.ts') {
		const variant = asArray(sec.variants).find((v) => isRec(v) && v.value !== undefined);
		const value = isRec(variant) ? variant.value : null;
		const first = Array.isArray(value) ? value[0] : value;
		return resolveSection(first, blocksByName, depth + 1);
	}
	// Named block ref: resolveType is a block name, not a `path/like/type`.
	if (!rt.includes('/')) {
		const block = blocksByName.get(rt);
		return block ? resolveSection(block, blocksByName, depth + 1) : null;
	}
	return sec;
}

// Page `sections` is normally an array; a page-level multivariate flag stores it as
// `{ variants: [{ value: [...sections] }] }`. Flatten both to a plain section list.
function flattenPageSections(sections: unknown): Rec[] {
	if (Array.isArray(sections)) return sections as Rec[];
	if (isRec(sections) && Array.isArray(sections.variants)) {
		const out: Rec[] = [];
		for (const v of sections.variants) {
			const value = isRec(v) ? v.value : null;
			if (Array.isArray(value)) out.push(...(value as Rec[]));
			else if (isRec(value)) out.push(value);
		}
		return out;
	}
	return [];
}

// Leaf component name from a Deco resolveType: `site/sections/Content/Breadcrumbs.tsx` → `Breadcrumbs`.
function leafName(resolveType: unknown): string | null {
	if (typeof resolveType !== 'string') return null;
	const m = /^site\/sections\/(?:.*\/)?([^/]+)\.(?:tsx|ts)$/.exec(resolveType);
	return m ? m[1] : null;
}

// ---- per-section transformers (Deco-native props → FastStore props) ----
// Each returns the FastStore section object, or null to drop.

function tSearchResult(sec: Rec): Rec | null {
	const page = isRec(sec.page) ? sec.page : {};
	const facets = Array.isArray(page.selectedFacets) ? (page.selectedFacets as Rec[]) : [];
	const cluster = facets.find((f) => f.key === 'productClusterIds');
	const first = typeof page.count === 'number' ? page.count : 36;
	const sort = mapSort(page.sort);
	const searchProps = cluster
		? { type: 'cluster', clusterId: String(cluster.value), first, sort }
		: { type: 'advanced', selectedFacets: facets, first, sort };
	const mapTitles = (list: unknown): Rec[] =>
		asArray(list).map((t) => ({
			matcherConfig: matcherConfig(t.matcher),
			title: t.title ?? '',
			description: t.description ?? '',
			...(typeof t.showMore === 'boolean' ? { showMore: t.showMore } : {}),
		}));
	// Deco split titles into top/middle/bottom lists; FastStore has a single list.
	const titlesSEOPLPs = [
		...mapTitles(sec.topTitlesSEOPLPs),
		...mapTitles(sec.titlesSEOPLPs),
		...mapTitles(sec.bottomTitlesSEOPLPs),
	];
	const notFoundBanners = asArray(sec.notFoundBanners)
		.filter((b) => str(b.src) || str(b.image))
		.map((b) => ({
			image: { src: str(b.src) ?? str(b.image) ?? '', alt: str(b.alt) ?? str(b.label) ?? '' },
			link: { url: str(b.href) ?? '' },
			label: str(b.label) ?? '',
		}));
	return {
		__resolveType: 'site/sections/SearchResult.tsx',
		skipLazyLoadingSection: true,
		filterSetup: [],
		floatingControls: true,
		renderModalBuy: true,
		renderModalSimilars: true,
		searchProps,
		sectionProps: DM,
		titlesSEOPLPs,
		...(notFoundBanners.length ? { notFoundBanners } : {}),
	};
}

function tBreadcrumbs(sec: Rec, pagePath: string): Rec {
	const items = asArray(sec.items).map((it) => ({
		label: it.text ?? it.label ?? '',
		url: (it.link as string) ?? pagePath,
	}));
	return {
		__resolveType: 'site/sections/StaticBreadcrumb.tsx',
		hideHome: false,
		items,
		sectionProps: {
			desktop: { marginTop: '0px', marginBottom: '32px' },
			mobile: { marginTop: '0px', marginBottom: '16px' },
		},
	};
}

function tDescriptionSEOPLP(sec: Rec): Rec {
	const descriptionsSEOPLPs = asArray(sec.descriptionsSEOPLPs).map((d) => ({
		description: d.description ?? '',
		matcherConfig: matcherConfig(d.matcher),
	}));
	return {
		__resolveType: 'site/sections/DescriptionSEOPLP.tsx',
		skipLazyLoadingSection: true,
		descriptionsSEOPLPs,
		sectionProps: DM,
	};
}

function tSuggestionsPLP(sec: Rec): Rec {
	const groups = asArray(sec.groups).map((g) => ({
		matcherConfig: matcherConfig(g.matcher),
		suggestions: asArray(g.suggestions).map((s) => ({ href: s.href ?? '*', title: s.title ?? '' })),
	}));
	return { __resolveType: 'site/sections/SuggestionsPLP.tsx', groups, sectionProps: DM };
}

function tCampaignCarouselPLP(sec: Rec): Rec {
	let groups: Rec[];
	if (Array.isArray(sec.groups)) {
		// `groups: [{ rule|matcher, label, images }]`
		groups = asArray(sec.groups).map((g) => ({
			images: g.images ?? [],
			label: str(g.label) ?? str(g.matcher) ?? '',
			matcherConfig: matcherConfig(g.rule ?? g.matcher),
		}));
	} else {
		// `banners: [{ rule|matcher, images }]`
		groups = asArray(sec.banners).map((b) => {
			const rule = isRec(b.rule) ? b.rule.matcher : b.matcher;
			return { images: b.images ?? [], label: str(rule) ?? '', matcherConfig: matcherConfig(rule) };
		});
	}
	return {
		__resolveType: 'site/sections/CampaignCarouselPLP.tsx',
		skipLazyLoadingSection: true,
		groups,
		mode: '1920x350 | 570x650',
		sectionProps: DM,
	};
}

function tBannerMosaic(sec: Rec): Rec | null {
	const items = asArray(sec.pages)
		.filter((p) => isRec(p.sliderOptions))
		.map((p) => ({
			matcherConfig: matcherConfig(isRec(p.canonicalMatcher) ? p.canonicalMatcher.matcher : undefined),
			sliderOptions: p.sliderOptions,
			...(isRec(p.titleOptions) ? { titleOptions: p.titleOptions } : {}),
		}));
	if (!items.length) return null;
	return { __resolveType: 'site/sections/BannerMosaic.tsx', skipLazyLoadingSection: true, sectionProps: DM, items };
}

// --- content sections whose source props already mirror the FastStore schema ---

const tParagraph = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/Paragraph.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	section: sec.section ?? '',
});

const tAboutUs = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/AboutUs.tsx',
	sectionProps: DM,
	contact: sec.contact ?? '',
	sections: asArray(sec.sections).map((s) => ({
		...(str(s.title) !== undefined ? { title: s.title } : {}),
		content: s.content ?? '',
		bannerSrc: s.bannerSrc ?? '',
		bannerAlt: s.bannerAlt ?? '',
	})),
});

const CONTACT_ITEM_KEYS = [
	'srcIcon',
	'iconHeight',
	'iconWidth',
	'text',
	'hrefLink',
	'external',
	'featured',
	'isSendEmail',
	'emailType',
	'labelChat',
];
const tContactUs = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/ContactUs.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	cards: asArray(sec.cards).map((c) => ({
		label: c.label ?? '',
		items: asArray(c.items).map((it) => keep(it, CONTACT_ITEM_KEYS)),
	})),
});

const tCouponsGallery = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/CouponsGallery.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	...(str(sec.content) !== undefined ? { content: sec.content } : {}),
	coupons: asArray(sec.coupons).map((c) =>
		keep(c, ['images', 'title', 'description', 'selectLink', 'link', 'coupon', 'restrictions']),
	),
});

const tBannerFullWidth = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/BannerFullWidth.tsx',
	sectionProps: DM,
	...keep(sec, ['desktop', 'mobile', 'alt', 'href']),
});

const tBannerWithForm = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/BannerWithForm.tsx',
	sectionProps: DM,
	...keep(sec, ['backgroundSrc', 'backgroundcolor', 'desktopHeight', 'mobileHeight', 'banner', 'title', 'active']),
});

const tBannerCompreERetire = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/BannerCompreERetire.tsx',
	sectionProps: DM,
	...keep(sec, ['text', 'banner', 'bannerMobile', 'bannerAlt']),
});

const tThreeBannerGrid = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/ThreeBannerGrid.tsx',
	sectionProps: DM,
	...keep(sec, ['OneImage', 'TwoImage', 'ThreeImage', 'mainImageOnLeft']),
});

const tCallToActionApp = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/CallToActionApp.tsx',
	sectionProps: DM,
	...keep(sec, ['mainImage', 'title', 'description', 'mainImageOnLeft']),
});

const tPageBlackFriday = (sec: Rec): Rec => ({
	// Deco-native PageBlackFriday hardcodes all copy/assets (empty Props). FastStore
	// expects CMS props — fill them on the landing page block after import.
	__resolveType: 'site/sections/PageBlackFriday.tsx',
	sectionProps: DM,
	...keep(sec, [
		'categoriesTitle',
		'categoriesDescription',
		'categorySlides',
		'sliderInterval',
		'appTitle',
		'appImage',
		'appStoreUrl',
		'faqTitle',
		'faqItems',
		'contactTitle',
		'contactContent',
		'contactBackgroundImage',
		'companyInfo',
		'socialLinks',
	]),
});

const tDashboardHeader = (): Rec => ({
	__resolveType: 'site/sections/DashboardHeader.tsx',
	sectionProps: DM,
});

const tSealsDashboard = (): Rec => ({
	__resolveType: 'site/sections/SealsDashboard.tsx',
	sectionProps: DM,
});

const tDashboardFooter = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/DashboardFooter.tsx',
	sectionProps: DM,
	text: str(sec.text) ?? 'Copyright © 2024, Lojas Torra. Todos os direitos reservados.',
	socialNetworkImages: asArray(sec.socialNetworkImages).map((item) => {
		const image = isRec(item.image) ? item.image : {};
		const size = str(image.size) ?? '';
		const [w, h] = size.split('x').map((n) => Number(n));
		return {
			url: str(item.url) ?? '',
			image: {
				src: str(image.src) ?? '',
				alt: str(image.alt) ?? '',
				...(Number.isFinite(w) ? { width: w } : {}),
				...(Number.isFinite(h) ? { height: h } : {}),
			},
		};
	}),
});

const tProductAnalysis = (): Rec => ({
	__resolveType: 'site/sections/ProductAnalysis.tsx',
	sectionProps: DM,
});

const tLinkTree = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/LinkTree.tsx',
	sectionProps: DM,
	...keep(sec, ['title', 'description', 'style', 'links', 'bgImage', 'avatar', 'titleRedes', 'social']),
});

const tTextRow = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/TextRow.tsx',
	sectionProps: DM,
	texts: Array.isArray(sec.texts) ? sec.texts : [],
});

const tAppBenefits = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/AppBenefits.tsx',
	sectionProps: DM,
	benefits: asArray(sec.benefits).map((b) => keep(b, ['icon', 'iconWidth', 'iconHeight', 'text'])),
});

const tSteps = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/Steps.tsx',
	sectionProps: DM,
	...keep(sec, ['upperText', 'title', 'description']),
	steps: asArray(sec.steps).map((s) => keep(s, ['icon', 'iconWidth', 'iconHeight', 'title', 'description'])),
});

const tInstitutionalBenefits = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/InstitutionalBenefits.tsx',
	sectionProps: DM,
	...keep(sec, ['upperText', 'isPrimaryColor', 'title']),
	benefits: asArray(sec.benefits).map((b) => keep(b, ['icon', 'iconWidth', 'iconHeight', 'text'])),
});

const tFAQ = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/FAQ.tsx',
	sectionProps: DM,
	title: sec.title ?? '',
	description: sec.description ?? '',
	icon: sec.icon ?? 'Faq',
	questions: asArray(sec.questions).map((q) => ({ question: q.question ?? '', answer: q.answer ?? '' })),
});

// MenuArticle carries the institutional links inline, but the FastStore InstitutionalMenu
// renders a fixed link set — so only the (empty) section marker is needed.
const tInstitutionalMenu = (): Rec => ({ __resolveType: 'site/sections/InstitutionalMenu.tsx', sectionProps: DM });

// Deco ProductShelf / BannerShelf drive the grid from a `productList` loader
// (`{ props: { query, collection, ids, count, sort } }`); FastStore uses `searchProps`.
function productListToSearchProps(products: unknown): Rec {
	const props = isRec(products) && isRec(products.props) ? products.props : {};
	const first = typeof props.count === 'number' ? props.count : 12;
	const sort = mapSort(props.sort);
	const collection = str(props.collection);
	if (collection) return { type: 'cluster', clusterId: collection, first, sort };
	const ids = Array.isArray(props.ids) ? props.ids.map((id) => String(id)) : [];
	if (ids.length) return { type: 'products', products: ids, first, sort };
	return { type: 'advanced', term: str(props.query) ?? '', first, sort };
}

function tProductShelf(sec: Rec): Rec {
	return {
		__resolveType: 'site/sections/ProductShelf.tsx',
		skipLazyLoadingSection: true,
		sectionProps: DM,
		...(str(sec.title) !== undefined ? { title: sec.title } : {}),
		searchProps: productListToSearchProps(sec.products),
	};
}

function tBannerShelf(sec: Rec): Rec | null {
	const desktopSrc = widgetSrc(sec.desktopSrc);
	const mobileSrc = widgetSrc(sec.mobileSrc) ?? desktopSrc;
	if (!desktopSrc && !mobileSrc) return null;
	const bg = isRec(sec.backgroundcolor) ? str(sec.backgroundcolor.text) : str(sec.backgroundColor);
	return {
		__resolveType: 'site/sections/BannerShelf.tsx',
		skipLazyLoadingSection: false,
		sectionProps: DM,
		desktopSrc: desktopSrc ?? '',
		mobileSrc: mobileSrc ?? '',
		searchProps: productListToSearchProps(sec.products),
		...(str(sec.title) !== undefined ? { title: sec.title } : {}),
		...(str(sec.alt) !== undefined ? { alt: sec.alt } : {}),
		...(str(sec.href) !== undefined ? { href: sec.href } : {}),
		...(str(sec.itemListId) !== undefined ? { itemListId: sec.itemListId } : {}),
		...(str(sec.itemListName) !== undefined ? { itemListName: sec.itemListName } : {}),
		...(bg !== undefined ? { backgroundColor: bg } : {}),
		...(isRec(sec.gaEvent) ? { gaEvent: keep(sec.gaEvent, GA_EVENT_KEYS) } : {}),
	};
}

const tOurStores = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/OurStores.tsx',
	sectionProps: DM,
	mobile: sec.mobile ?? '',
	desktop: sec.desktop ?? '',
	alt: sec.alt ?? 'Background',
	...(typeof sec.preload === 'boolean' ? { preload: sec.preload } : {}),
});

// --- sections with no direct FastStore counterpart, mapped onto the closest one ---

// TorraBanner "Banner Único" → a single responsive BannerFullWidth (widths from the mode preset).
function tBannerUnique(sec: Rec): Rec | null {
	const page = asArray(sec.pages)[0];
	if (!isRec(page) || !isRec(page.banner)) return null;
	const b = page.banner;
	const w = parseModeWidths(page.mode);
	return {
		__resolveType: 'site/sections/BannerFullWidth.tsx',
		sectionProps: DM,
		desktop: { src: b.desktop ?? '', width: w.desktop },
		mobile: { src: b.mobile ?? '', width: w.mobile },
		alt: b.alt ?? '',
		...(str(b.href) !== undefined ? { href: b.href } : {}),
	};
}

// TorraBanner "Banner Slider" → the rebuilt BannerSlider carousel (desktop/mobile slides + gaEvent).
const SLIDER_MODES = new Set(['1920x550 | 570x650', '1920x350 | 570x650', '1920x350 | 720x750']);
const GA_EVENT_KEYS = ['eventType', 'promotionID', 'promotionName', 'locationID', 'creativeName', 'creativeSlot'];

function widgetSrc(v: unknown): string | undefined {
	const direct = str(v);
	if (direct) return direct;
	if (!isRec(v)) return undefined;
	for (const variant of asArray(v.variants)) {
		const value = str(variant.value);
		if (value) return value;
	}
	return undefined;
}

function tBannerNewsCarrousel(sec: Rec): Rec | null {
	const banners = asArray(sec.banners)
		.map((b) => {
			const desktop = widgetSrc(b.src) ?? '';
			const mobile = widgetSrc(b.srcMobile) ?? desktop;
			if (!desktop && !mobile) return null;
			return {
				desktop,
				mobile,
				...(str(b.alt) !== undefined ? { alt: b.alt } : {}),
				...(str(b.altMobile) !== undefined ? { altMobile: b.altMobile } : {}),
				...(str(b.href) !== undefined ? { href: b.href } : {}),
				...(str(b.hrefMobile) !== undefined ? { hrefMobile: b.hrefMobile } : {}),
				...(typeof b.hiddenDesktop === 'boolean' ? { hiddenDesktop: b.hiddenDesktop } : {}),
				...(typeof b.hiddenMobile === 'boolean' ? { hiddenMobile: b.hiddenMobile } : {}),
				...(isRec(b.gaEvent) ? { gaEvent: keep(b.gaEvent, GA_EVENT_KEYS) } : {}),
			};
		})
		.filter((b): b is NonNullable<typeof b> => b !== null);
	if (!banners.length) return null;
	return {
		__resolveType: 'site/sections/BannerNewsCarrousel.tsx',
		sectionProps: DM,
		...(str(sec.title) !== undefined ? { title: sec.title } : {}),
		banners,
		...(typeof sec.interval === 'number' ? { interval: sec.interval } : {}),
	};
}
function tBannerSlider(sec: Rec): Rec | null {
	const page = asArray(sec.pages)[0];
	if (!isRec(page)) return null;
	const opts = isRec(page.sliderOptions) ? page.sliderOptions : page;
	const banners = asArray(opts.banners)
		.map((b) => ({
			desktop: str(b.desktop) ?? '',
			mobile: str(b.mobile) ?? '',
			alt: str(b.alt) ?? '',
			...(str(b.href) !== undefined ? { href: b.href } : {}),
			...(isRec(b.gaEvent) ? { gaEvent: keep(b.gaEvent, GA_EVENT_KEYS) } : {}),
		}))
		.filter((b) => b.desktop || b.mobile);
	if (!banners.length) return null;
	const mode = str(opts.mode);
	return {
		__resolveType: 'site/sections/BannerSlider.tsx',
		skipLazyLoadingSection: true,
		sectionProps: DM,
		...(mode && SLIDER_MODES.has(mode) ? { mode } : {}),
		banners,
	};
}

// BannerWithTitle → BannerFullWidth (its optional heading is dropped; unused on migrated pages).
function tBannerWithTitle(sec: Rec): Rec | null {
	if (!str(sec.desktop) && !str(sec.mobile)) return null;
	return {
		__resolveType: 'site/sections/BannerFullWidth.tsx',
		sectionProps: DM,
		desktop: { src: sec.desktop ?? sec.mobile ?? '', width: 1920 },
		mobile: { src: sec.mobile ?? sec.desktop ?? '', width: 570 },
		alt: sec.alt ?? '',
		...(str(sec.href) !== undefined ? { href: sec.href } : {}),
	};
}

// TextSection (title + HTML per group) → Paragraph (first group).
function tTextSection(sec: Rec): Rec | null {
	const g = asArray(sec.groups)[0];
	if (!isRec(g)) return null;
	return {
		__resolveType: 'site/sections/Paragraph.tsx',
		sectionProps: DM,
		...(str(g.title) !== undefined ? { title: g.title } : {}),
		section: g.description ?? '',
	};
}

// SizeLinks (grouped size-filter links).
function tSizeLinks(sec: Rec): Rec | null {
	const groups = asArray(sec.groups)
		.map((g) => ({
			matcherConfig: matcherConfig(g.matcher),
			...(str(g.title) !== undefined ? { title: g.title } : {}),
			...(g.disabled === true ? { disabled: true } : {}),
			items: asArray(g.items)
				.map((i) => ({
					text: str(i.text) ?? '',
					href: str(i.href) ?? '',
					...(i.newTab === true ? { newTab: true } : {}),
				}))
				.filter((i) => i.text || i.href),
		}))
		.filter((g) => g.items.length > 0);
	if (!groups.length) return null;
	return {
		__resolveType: 'site/sections/SizeLinks.tsx',
		skipLazyLoadingSection: true,
		groups,
		sectionProps: DM,
	};
}

// --- sections rebuilt in src/sections just for this migration ---

const tSocialMedia = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/SocialMedia.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	socials: asArray(sec.socials).map((s) =>
		keep(s, ['icon', 'iconWidth', 'iconHeight', 'bgColor', 'href', 'external']),
	),
});

const tImageGallery = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/ImageGallery.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	...(str(sec.description) !== undefined ? { description: sec.description } : {}),
	banners: asArray(sec.banners).map((b) => keep(b, ['srcMobile', 'srcDesktop', 'alt', 'href', 'gaEvent'])),
	...(isRec(sec.layout) ? { layout: sec.layout } : {}),
});

const tVideoGrid = (sec: Rec): Rec => ({
	__resolveType: 'site/sections/VideoGrid.tsx',
	sectionProps: DM,
	...(str(sec.title) !== undefined ? { title: sec.title } : {}),
	...(str(sec.mainVideoKey) !== undefined ? { mainVideoKey: sec.mainVideoKey } : {}),
	...(str(sec.backgroundSrc) !== undefined ? { backgroundSrc: sec.backgroundSrc } : {}),
	videos: asArray(sec.videos).map((v) => keep(v, ['videoKey', 'date', 'theme', 'description'])),
});

const tBannerWithButton = (sec: Rec): Rec | null => {
	const groups = asArray(sec.groups)
		.map((g) => ({
			matcherConfig: matcherConfig(g.matcher),
			...(str(g.title) !== undefined ? { title: g.title } : {}),
			banners: asArray(g.banners).map((b) =>
				keep(b, ['src', 'width', 'height', 'alt', 'href', 'openInNewTab', 'label', 'gaEvent']),
			),
		}))
		.filter((g) => g.banners.length > 0);
	if (!groups.length) return null;
	return {
		__resolveType: 'site/sections/BannerWithButton.tsx',
		sectionProps: DM,
		groups,
		...(typeof sec.interval === 'number' ? { interval: sec.interval } : {}),
	};
};

function keep(sec: Rec, keys: string[]): Rec {
	const out: Rec = {};
	for (const k of keys) if (sec[k] !== undefined) out[k] = sec[k];
	return out;
}

// leaf component name → transformer
const TRANSFORMERS: Record<string, (sec: Rec, pagePath: string) => Rec | null> = {
	// PLP building blocks
	Breadcrumbs: (s, p) => tBreadcrumbs(s, p),
	CampaignCarouselPLP: (s) => tCampaignCarouselPLP(s),
	DescriptionSEOPLP: (s) => tDescriptionSEOPLP(s),
	SearchResult: (s) => tSearchResult(s),
	SuggestionsPLP: (s) => tSuggestionsPLP(s),
	BannerMosaic: (s) => tBannerMosaic(s),
	// content sections
	Paragraph: (s) => tParagraph(s),
	AboutUs: (s) => tAboutUs(s),
	ContactUs: (s) => tContactUs(s),
	CouponsGallery: (s) => tCouponsGallery(s),
	BannerFullWidth: (s) => tBannerFullWidth(s),
	BannerNewsCarrousel: (s) => tBannerNewsCarrousel(s),
	BannerWithForm: (s) => tBannerWithForm(s),
	BannerCompreERetire: (s) => tBannerCompreERetire(s),
	ThreeBannerGrid: (s) => tThreeBannerGrid(s),
	CallToActionApp: (s) => tCallToActionApp(s),
	PageBlackFriday: (s) => tPageBlackFriday(s),
	// Deco-native dashboard paths → FastStore section names
	DashboardHeaderSection: () => tDashboardHeader(),
	DashboardSealSection: () => tSealsDashboard(),
	DashBoardFooterSection: (s) => tDashboardFooter(s),
	// ProductAnalysis/Content.tsx leaf name is `Content` — also accept ProductAnalysis
	Content: (_s, pagePath) => (pagePath === '/product-view-analysis' ? tProductAnalysis() : null),
	ProductAnalysis: () => tProductAnalysis(),
	LinkTree: (s) => tLinkTree(s),
	TextRow: (s) => tTextRow(s),
	AppBenefits: (s) => tAppBenefits(s),
	Steps: (s) => tSteps(s),
	InstitutionalBenefits: (s) => tInstitutionalBenefits(s),
	FAQ: (s) => tFAQ(s),
	MenuArticle: () => tInstitutionalMenu(),
	SearchStore: (s) => tOurStores(s),
	ProductShelf: (s) => tProductShelf(s),
	BannerShelf: (s) => tBannerShelf(s),
	// mapped-onto-closest
	BannerSlider: (s) => tBannerSlider(s),
	BannerUnique: (s) => tBannerUnique(s),
	BannerWithTitle: (s) => tBannerWithTitle(s),
	TextSection: (s) => tTextSection(s),
	// rebuilt sections (src/sections/{SocialMedia,ImageGallery,VideoGrid,BannerWithButton,SizeLinks})
	SizeLinks: (s) => tSizeLinks(s),
	SocialMedia: (s) => tSocialMedia(s),
	ImageGallery: (s) => tImageGallery(s),
	VideoGrid: (s) => tVideoGrid(s),
	BannerWithButton: (s) => tBannerWithButton(s),
};

const HEADER = { __resolveType: 'header', __faststoreSkipRender: true };
const FOOTER = { __resolveType: 'footer', __faststoreSkipRender: true };

const slugKey = (p: string): string => p.replace(/^\//, '').replace(/\//g, '-') || 'root';

const dropped: Record<string, number> = {};

type ConvertResult = { block: Rec; key: string; kind: 'plp' | 'content' } | null;

function convertPage(source: Rec, order: number, blocksByName: Map<string, Rec>): ConvertResult {
	const rawPath = typeof source.path === 'string' ? source.path : null;
	const name = typeof source.name === 'string' ? source.name : (rawPath ?? 'Página');
	if (!rawPath || !rawPath.startsWith('/')) return null;
	// Only migrate the explicitly requested pages. A broad "any page with a SearchResult"
	// rule also pulls in template / system routes (`/*`, `/s`, `/search-algolia`, ...).
	if (!TARGET_CONTENT_PATHS.has(rawPath)) return null;

	const content: Rec[] = [];
	for (const raw of flattenPageSections(source.sections)) {
		const sec = resolveSection(raw, blocksByName);
		if (!isRec(sec)) continue;
		const leaf = leafName(sec.__resolveType);
		if (!leaf) continue; // unresolved named ref / non-section → dropped
		const transformer = TRANSFORMERS[leaf];
		if (!transformer) {
			dropped[leaf] = (dropped[leaf] ?? 0) + 1;
			continue;
		}
		const out = transformer(sec, rawPath);
		if (out) content.push(out);
		else dropped[leaf] = (dropped[leaf] ?? 0) + 1;
	}

	if (content.length === 0) return null; // nothing mappable survived → skip
	const hasSearch = content.some((s) => s.__resolveType === 'site/sections/SearchResult.tsx');
	const kind = hasSearch ? 'plp' : 'content';

	const id = String(source.__decoId ?? order);
	const seo = { slug: rawPath, title: name, description: '' };
	const block: Rec = {
		__resolveType: 'website/pages/Page.tsx',
		name,
		path: rawPath,
		sections: [HEADER, ...content, FOOTER],
		seo,
		__settings: { seo },
		__cms: {
			source: 'lojastorra-2',
			contentType: 'landingPage',
			documentId: id,
			id,
			status: 'published',
			versionStatus: 'published',
			sourceOrder: order,
			routePrimary: true,
			originalSlug: rawPath,
			pageKind: kind,
		},
	};
	return { block, key: `pages-faststore-landingPage-${slugKey(rawPath)}-${id}`, kind };
}

async function main(): Promise<void> {
	const allFiles = (await readdir(SRC_DIR)).filter((f) => f.endsWith('.json'));

	// Read every block so named refs (SearchResult, MenuArticle, ...) resolve by decoded name.
	const blocksByName = new Map<string, Rec>();
	let unparsed = 0;
	for (const file of allFiles) {
		try {
			const parsed = JSON.parse(await readFile(path.join(SRC_DIR, file), 'utf8')) as Rec;
			let name: string;
			try {
				name = decodeURIComponent(file.replace(/\.json$/, ''));
			} catch {
				name = file.replace(/\.json$/, '');
			}
			blocksByName.set(name, parsed);
		} catch {
			unparsed++;
		}
	}

	await mkdir(OUT_DIR, { recursive: true });

	// Surgical import: only ADD pages whose route is not already served by an existing
	// block. The ~239 landing pages already in `.deco/blocks` render fine, so we never
	// rewrite them — this run just fills in the pages that never migrated.
	const existingPaths = new Set<string>();
	for (const file of (await readdir(OUT_DIR)).filter((f) => f.startsWith('pages-') && f.endsWith('.json'))) {
		try {
			const block = JSON.parse(await readFile(path.join(OUT_DIR, file), 'utf8')) as Rec;
			if (typeof block.path === 'string') existingPaths.add(block.path);
		} catch {
			// ignore unreadable existing blocks
		}
	}

	const pageFiles = allFiles.filter((f) => f.startsWith('pages-')).sort();

	const seenPaths = new Set<string>();
	let plp = 0;
	let contentPages = 0;
	let skippedExisting = 0;
	let skipped = 0;
	let order = 0;

	for (const file of pageFiles) {
		let source: Rec;
		try {
			source = JSON.parse(await readFile(path.join(SRC_DIR, file), 'utf8')) as Rec;
		} catch {
			continue; // already counted in unparsed
		}
		// Stable documentId from the filename's trailing token (numeric CMS id or code hash),
		// e.g. `pages-Adidas-921715.json` → 921715, `pages-quemsomos-a8c06ee3024a.json` → a8c06ee3024a.
		const idMatch = /-([^-]+)\.json$/.exec(file);
		if (idMatch) source.__decoId = idMatch[1];
		const result = convertPage(source, order, blocksByName);
		if (!result) {
			skipped++;
			continue;
		}
		const pagePath = result.block.path as string;
		if (existingPaths.has(pagePath) || seenPaths.has(pagePath)) {
			skippedExisting++;
			continue; // route already served (existing block or an earlier source for this slug)
		}
		seenPaths.add(pagePath);
		order++;
		if (result.kind === 'plp') plp++;
		else contentPages++;
		await writeFile(path.join(OUT_DIR, `${result.key}.json`), `${JSON.stringify(result.block, null, 2)}\n`);
	}

	console.log(
		`lojastorra-2 import: ${plp} PLP + ${contentPages} content block(s) added, ${skippedExisting} already served, ${skipped} skipped, ${unparsed} unparsable.`,
	);
	const droppedSorted = Object.entries(dropped).sort((a, b) => b[1] - a[1]);
	console.log(`dropped sections (no transformer / empty): ${droppedSorted.length} distinct`);
	for (const [name, count] of droppedSorted.slice(0, 40)) console.log(`  ${String(count).padStart(4)}  ${name}`);
}

void main();
