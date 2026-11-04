import { parseDraftPointer, resolveDraftDecofile } from './deco-draft';
import { patchNextPreviewForDraft } from './deco-draft-next-patch';
import { testUrlPattern } from '../sdk/matcher/url';
import { fetchProductClusterName } from '../sdk/vtex/search/fetchProductClusterName';
import skipLazySchemaDefaults from './skip-lazy.generated.json';

type ResolvedSection = {
	component: string;
	index?: number;
	props: Record<string, unknown>;
};

// The shape FastStore's RenderSections consumes (resolves the component by
// `$componentKey ?? name`).
type FastStoreSection = { $componentKey: string; data: Record<string, unknown>; name: string };

type DecoPageResult = {
	blockKey?: string;
	resolvedSections: ResolvedSection[];
};

type DecoMatcherContext = {
	path?: string;
	url?: string;
};

type DecoRuntime = {
	registerSections(sections: Record<string, () => Promise<{ default: () => null }>>): void;
	resolveDecoPage(targetPath: string): Promise<DecoPageResult | null>;
	/** Resolve a raw section list with an explicit matcherCtx (path/url). */
	resolvePageSections(rawSections: unknown, matcherCtx?: DecoMatcherContext): Promise<ResolvedSection[]>;
	setBlocks(blocks: Record<string, unknown>): void;
	// Per-request decofile overlay (AsyncLocalStorage-backed). Used to resolve a
	// pulled draft snapshot without mutating the global published blocks, so a
	// `?__draft=` request never races concurrent published traffic.
	withBlocksOverride<T>(override: Record<string, unknown>, fn: () => T): T;
};

type CmsMetadata = {
	contentType?: string;
	documentId?: string;
	id?: string;
	routePrimary?: boolean;
	sectionIds?: Array<string | null>;
	sourceOrder?: number;
	status?: string;
	versionId?: string | null;
	versionStatus?: string;
};

type PageBlock = {
	__cms?: CmsMetadata;
	__settings?: Record<string, unknown>;
	name?: string;
	path?: string;
	sections?: unknown[];
	seo?: Record<string, unknown>;
};

// A `.deco` page resolved into the shape the FastStore v4 Content Platform runtime
// consumes. `sections` already carry the FastStore section `name` (RenderSections
// resolves the component by `$componentKey ?? name`), so no parser step is needed —
// the ClientCP patch returns this straight to `@faststore/core`.
type ResolvedDoc = {
	id: string;
	name: string;
	sections: FastStoreSection[];
	settings: Record<string, unknown>;
	slug: string | null;
	sourceOrder: number;
	type: string;
};

// Mirrors `@vtex/client-cp`'s `ContentEntry` (the Data Plane `listEntries` item).
type ContentEntry = {
	account: string;
	createdAt: string;
	createdBy: string;
	id: string;
	name: string;
	slug: string;
	storeId: string;
	updatedAt: string;
	updatedBy: string;
};

type EntriesList = {
	entries: ContentEntry[];
	hasNextPage: boolean;
	totalItems: number;
};

// The already-parsed page content `@vtex/client-cp.getEntry` returns (it runs
// `entryDataToPageContentType` internally). We build it directly from the decofile.
type PageContent = {
	id: string;
	name: string;
	sections: ResolvedDoc['sections'];
	settings: Record<string, unknown>;
	status: string;
	type: string;
	versionId: string | null;
};

type EntryPathParams = {
	accountName: string;
	branchId?: string;
	contentType: string;
	entryId?: string;
	slug?: string;
	storeId: string;
};

const INSTALL_KEY = '__faststoreDecoCmsAdapter';
const HANDLER_KEY = '__faststoreDecoCmsHandler';
const CLIENT_PATCH_KEY = Symbol.for('faststore.decoCms.clientPatch');
const SYNTHETIC_PATH_PREFIX = '/__faststore-cms/';
// Content Platform entries expose timestamps; nothing in the runtime reads them, so a
// fixed value keeps the served payload stable across reloads.
const STATIC_TIMESTAMP = '1970-01-01T00:00:00.000Z';

/**
 * A saved global section can be listed inside every Deco page so editors can
 * reach it from that page's block tree. FastStore renders the same section
 * from the global shell, so these references must not become page content too.
 */
const FASTSTORE_SKIP_RENDER = '__faststoreSkipRender';

// The `site` app block (site/apps/site.ts) may carry `globalSections` — sections
// the editor wants on (selected) storefront pages. We resolve them per request
// path so Deco Match (pathname / multi) sees the real URL — e.g. a mosaic gated
// to `/dia-das-criancas` and `/infantil` appears on both without duplicating the
// block onto Category + landing. (Resolving once against a synthetic page path
// made every pathname Match fail.)
const SITE_APP_RESOLVE_TYPE = 'site/apps/site.ts';
const SITE_BLOCK_ID = 'site';

// Legacy VTEX product-cluster URLs — `/{clusterId}?map=productClusterIds` (e.g. a shelf's
// "Ver tudo", or a link indexed from the old storefront) — have no FastStore route: cluster
// PLPs live as CMS landing pages at *named* slugs (`/basicos`, `/barbie`, …), so a bare
// numeric path resolves to nothing and 404s. Instead of a redirect per cluster (there are
// dozens, plus indexed URLs we don't control), we synthesize a landing page on the fly for a
// bare numeric slug, carrying the same `SearchResult` cluster section the CMS pages use. The
// section fetches the cluster's products client-side from `searchProps`, so a static section
// descriptor renders identically to a hand-built page. `getStaticProps` checks the landing
// page BEFORE the VTEX collection query, so this short-circuits the 404 and keeps the URL.
const CLUSTER_SLUG_RE = /^\/(\d+)$/;
const CLUSTER_PAGE_ID_PREFIX = 'deco-legacy-cluster-';

export type ClusterNameResolver = (clusterId: string) => Promise<string | null>;

let resolveClusterName: ClusterNameResolver = fetchProductClusterName;

/** Test hook — swap the VTEX lookup so adapter tests stay offline. */
export const setClusterNameResolver = (resolver?: ClusterNameResolver): void => {
	resolveClusterName = resolver ?? fetchProductClusterName;
};

// Mirrors the resolved shape of the `SearchResult` cluster section used by the CMS cluster
// PLPs (props copied from a real page, e.g. `/basicos`). Kept in sync by hand — it's a small,
// stable prop set; the section's own schema supplies defaults for anything omitted here.
function clusterLandingSections(clusterId: string, clusterName: string): FastStoreSection[] {
	const data = {
		skipLazyLoadingSection: true,
		filterSetup: [] as unknown[],
		floatingControls: true,
		renderModalBuy: true,
		renderModalSimilars: true,
		searchProps: { type: 'cluster', clusterId, clusterName, first: 36, sort: 'release_desc' },
		sectionProps: {
			desktop: { marginTop: '0px', marginBottom: '0px' },
			mobile: { marginTop: '0px', marginBottom: '0px' },
		},
	};
	return [{ $componentKey: 'SearchResult', data, name: 'SearchResult' }];
}

// FastStore section that emits `<meta name="robots" content="noindex, nofollow">`
// (src/components/sections/no-index). Registered in src/components/index.tsx.
const NO_INDEX_COMPONENT = 'NoIndex';

// When a page's SEO settings carry `noIndexing: true` (the "No Indexing" field of
// the CMS SEO block), prepend a synthetic section that renders `<NextSeo noindex
// nofollow />`. The page `<head>` here is rendered by @faststore/core (next-seo),
// which has no per-page noindex input, so we inject a next-seo section instead of
// relying on a setting the core would ignore. `skipLazyLoadingSection` forces SSR
// so the robots meta lands in the initial HTML (crawlers never run the deferred,
// client-only render).
function noIndexSectionsFor(settings: Record<string, unknown>): FastStoreSection[] {
	const seo = isRecord(settings.seo) ? settings.seo : undefined;
	if (!seo || seo.noIndexing !== true) return [];
	return [{ $componentKey: NO_INDEX_COMPONENT, data: { skipLazyLoadingSection: true }, name: NO_INDEX_COMPONENT }];
}

// Sections whose props carry a list of URL-matched entries of which the client renders at
// most one. The `DescriptionSEOPLP - Category` block holds every category's SEO text
// (~750KB); shipping all of them on every PLP bloated each page to ~1.7MB of HTML and made
// uncached PLP renders slow enough to time out in production.
const URL_MATCHED_LIST_PROPS: Record<string, string> = {
	DescriptionSEOPLP: 'descriptionsSEOPLPs',
};

// Same test the client runs (src/sdk/matcher + filterMatching): an entry survives when
// it has no URL matchers, or at least one URL matcher matches the path (OR within type —
// AND with other matcher types is left to the client). Entries with a regex that fails to
// compile are kept so the client still decides them exactly as before.
function keepForPath(entry: unknown, path: string): boolean {
	if (!isRecord(entry)) return false;
	const matchers = isRecord(entry.matcherConfig) ? entry.matcherConfig.matchers : undefined;
	if (!Array.isArray(matchers)) return true;

	const urlMatchers = matchers.filter(
		(matcher): matcher is Record<string, unknown> =>
			isRecord(matcher) &&
			matcher.matcherType === 'url' &&
			typeof matcher.urlRegex === 'string' &&
			!!matcher.urlRegex,
	);
	if (!urlMatchers.length) return true;

	return urlMatchers.some((matcher) => {
		// Paridade com o client (`src/sdk/matcher/url.ts`). Regex inválida
		// mantém o entry (o client decide), como antes.
		try {
			return testUrlPattern(matcher.urlRegex as string, path);
		} catch {
			return true;
		}
	});
}

// PLP content is one memoized template shared by every category URL, so the per-URL trim is
// applied to a copy at request time, from the slug FastStore passes along with the entry id.
function trimUrlMatchedLists(page: PageContent, slug: string): PageContent {
	const path = slug.startsWith('/') ? slug : `/${slug}`;
	let changed = false;
	const sections = page.sections.map((section) => {
		const listProp = URL_MATCHED_LIST_PROPS[section.$componentKey];
		const list = listProp ? section.data[listProp] : undefined;
		if (!listProp || !Array.isArray(list)) return section;
		changed = true;
		return { ...section, data: { ...section.data, [listProp]: list.filter((entry) => keepForPath(entry, path)) } };
	});
	return changed ? { ...page, sections } : page;
}

const state = {
	clientCalls: 0,
	resolvedDocuments: 0,
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function collectSectionKeys(value: unknown, keys = new Set<string>()): Set<string> {
	if (Array.isArray(value)) {
		for (const child of value) collectSectionKeys(child, keys);
		return keys;
	}
	if (!isRecord(value)) return keys;

	if (typeof value.__resolveType === 'string' && /^site\/sections\/.+\.tsx$/.test(value.__resolveType)) {
		keys.add(value.__resolveType);
	}
	for (const child of Object.values(value)) collectSectionKeys(child, keys);
	return keys;
}

function sectionName(component: string): string {
	const match = /^site\/sections\/(.+)\.tsx$/.exec(component);
	return match?.[1] ?? component;
}

/**
 * Sections rendered on the server (never wrapped in FastStore's ViewportObserver) when the Deco
 * block omits `skipLazyLoadingSection` — common after import / legacy content. Explicit `false`
 * in content always wins.
 *
 * The schema half (`skipLazyLoadingSection.default === true` in `.deco/meta.gen.json`) is
 * computed by scripts/deco/build-runtime.ts and imported here so it ships inside the bundle.
 * Reading meta.gen.json from disk at runtime silently failed on WebOps (the file is not traced
 * into the build), turning every section lazy: PLP grids, SEO text and FAQ were client-only.
 *
 * `ProductDetails` is the PDP's main, above-the-fold section (price, buy button, description);
 * lazy-loading it left the PDP HTML without the product until hydration + intersection/TTI.
 */
const ALWAYS_SSR_SECTIONS = ['ProductDetails'];
const SKIP_LAZY_BY_SCHEMA_DEFAULT: ReadonlySet<string> = new Set([...skipLazySchemaDefaults, ...ALWAYS_SSR_SECTIONS]);

/** Apply schema defaults that FastStore reads from section `data` (not Deco resolve). */
function applySectionDataDefaults(name: string, data: Record<string, unknown>): Record<string, unknown> {
	if (data.skipLazyLoadingSection !== undefined) return data;
	if (!SKIP_LAZY_BY_SCHEMA_DEFAULT.has(name)) return data;
	return { ...data, skipLazyLoadingSection: true };
}

// Map runtime-resolved sections to the shape FastStore renders, dropping the
// ones flagged for skip-render (global sections referenced inside a page tree).
function toFastStoreSections(resolved: ResolvedSection[]): FastStoreSection[] {
	return resolved
		.filter(({ props }) => props[FASTSTORE_SKIP_RENDER] !== true)
		.map((section) => {
			const { [FASTSTORE_SKIP_RENDER]: _skipRender, ...data } = section.props;
			const name = sectionName(section.component);
			return { $componentKey: name, data: applySectionDataDefaults(name, data), name };
		});
}

function contentTypeFor(page: PageBlock): string | null {
	if (page.__cms?.contentType) return page.__cms.contentType;
	if (page.path && !page.path.startsWith(SYNTHETIC_PATH_PREFIX)) return page.path === '/' ? 'home' : 'landingPage';
	return null;
}

function settingsFor(block: PageBlock): Record<string, unknown> {
	const settings = block.__settings ?? (block.seo ? { seo: block.seo } : {});
	// `path` is the source of truth for the route, so the SEO slug handed to
	// FastStore (canonical, og:url, ...) must mirror it — never a `seo.slug`
	// that drifted from the real route (e.g. a page duplicated in the CMS).
	// Synthetic system pages (pdp/plp/search templates, ...) are skipped: their
	// path is an internal placeholder, not a canonical URL.
	if (isRecord(settings.seo) && typeof block.path === 'string' && !block.path.startsWith(SYNTHETIC_PATH_PREFIX)) {
		return { ...settings, seo: { ...settings.seo, slug: block.path } };
	}
	return settings;
}

function docIdFor(key: string, block: PageBlock): string {
	return block.__cms?.documentId ?? block.__cms?.id ?? key;
}

function slugFor(block: PageBlock): string | null {
	// `path` is the single source of truth for the route. `seo.slug` is a
	// content field that can drift from `path` (e.g. a page duplicated in the
	// CMS keeps the source page's slug), so it must not drive routing.
	return typeof block.path === 'string' ? block.path : null;
}

type IndexedPage = {
	block: PageBlock;
	docId: string;
	key: string;
	slug: string | null;
	type: string;
};

export type DecoCmsHandler = {
	// `draftPointer` (a `?__draft=` token) resolves against a pulled draft
	// snapshot instead of the published blocks; omitted/unresolvable → published.
	// `matcherPath` is the storefront URL used to evaluate Match on site.globalSections
	// (required for PLP templates that share one CMS doc across many slugs).
	getEntryById(entryId: string, draftPointer?: string, matcherPath?: string): Promise<PageContent | null>;
	getEntryBySlug(contentType: string, slug: string, draftPointer?: string): Promise<PageContent | null>;
	listEntries(contentType: string, accountName: string, storeId: string, draftPointer?: string): Promise<EntriesList>;
	// Swap the decofile in place without restarting the process. Used by the
	// dev-only `.deco/blocks` watcher so edits are served immediately.
	reload(blocks: Record<string, unknown>): void;
};

function normalizeMatcherPath(slugOrPath: string): string {
	return slugOrPath.startsWith('/') ? slugOrPath : `/${slugOrPath}`;
}

/** Read `site.globalSections` from a blocks map (published or draft). */
function readRawGlobalSections(blocks: Record<string, unknown>): unknown[] {
	const siteEntry = Object.values(blocks).find(
		(value) => isRecord(value) && value.__resolveType === SITE_APP_RESOLVE_TYPE,
	);
	const siteBlock = isRecord(siteEntry)
		? (siteEntry as Record<string, unknown>)
		: isRecord(blocks[SITE_BLOCK_ID])
			? (blocks[SITE_BLOCK_ID] as Record<string, unknown>)
			: undefined;
	return Array.isArray(siteBlock?.globalSections) ? siteBlock!.globalSections : [];
}

/** Build the CMS page index (by docId + ordered list) from a blocks map. */
function indexPages(blocks: Record<string, unknown>): { byId: Map<string, IndexedPage>; pages: IndexedPage[] } {
	const pages: IndexedPage[] = Object.entries(blocks)
		.filter(([key, value]) => key.startsWith('pages-') && isRecord(value))
		.map(([key, value]) => ({ key, block: value as PageBlock }))
		.filter(({ block }) => contentTypeFor(block) !== null && typeof block.path === 'string')
		.map(({ key, block }) => ({
			block,
			docId: docIdFor(key, block),
			key,
			slug: slugFor(block),
			type: contentTypeFor(block)!,
		}));
	return { byId: new Map(pages.map((page) => [page.docId, page])), pages };
}

/** Register the section stubs the runtime needs to resolve a blocks map (global, additive). */
function registerSectionsFor(runtime: DecoRuntime, runtimeBlocks: Record<string, unknown>): void {
	const sectionKeys = collectSectionKeys(runtimeBlocks);
	runtime.registerSections(
		Object.fromEntries(Array.from(sectionKeys).map((key) => [key, async () => ({ default: () => null })])),
	);
}

export function createDecoCmsHandler(initialBlocks: Record<string, unknown>, runtime: DecoRuntime): DecoCmsHandler {
	// A resolution "view" over one blocks map: the page index, a memoised
	// resolve cache, raw `site.globalSections`, and — for a draft — the override
	// those resolves run inside. The published view resolves against the global
	// decofile (`override: null`); each draft view resolves inside
	// `withBlocksOverride` so it never races concurrent published traffic.
	type View = {
		byId: Map<string, IndexedPage>;
		cache: Map<string, Promise<ResolvedDoc>>;
		/** Per storefront path — Match on global sections depends on the URL. */
		globalSectionsByPath: Map<string, Promise<FastStoreSection[]>>;
		rawGlobalSections: unknown[];
		// The blocks map this view resolves against. For a draft view it is also
		// the override that resolution runs inside; for published, resolution
		// reads the global decofile and `override` is null.
		override: Record<string, unknown> | null;
		pages: IndexedPage[];
		runtimeBlocks: Record<string, unknown>;
	};

	const makeView = (blocks: Record<string, unknown>, asOverride: boolean): View => {
		const rawGlobalSections = readRawGlobalSections(blocks);
		registerSectionsFor(runtime, blocks);
		const { byId, pages } = indexPages(blocks);
		return {
			byId,
			cache: new Map(),
			globalSectionsByPath: new Map(),
			rawGlobalSections,
			override: asOverride ? blocks : null,
			pages,
			runtimeBlocks: blocks,
		};
	};

	// `published` is reassigned on every reload; the read paths below capture it
	// fresh through `getView` so a swap takes effect on the next call.
	let published: View;

	const applyBlocks = (blocks: Record<string, unknown>): void => {
		published = makeView(blocks, false);
		// The published view resolves against the global decofile.
		runtime.setBlocks(published.runtimeBlocks);
	};

	// Draft views are cached per pointer and bounded — a decofile is routinely
	// multi-megabyte, so an unbounded map would grow with every branch head.
	const MAX_DRAFT_VIEWS = 3;
	const draftViews = new Map<string, View>();

	applyBlocks(initialBlocks);

	// Resolve the view a request targets: the published one, or a draft pulled
	// from the pointer. A pointer that cannot be resolved (disabled, disallowed
	// host, unreachable) degrades to published rather than breaking the page.
	const getView = async (draftPointer?: string): Promise<View> => {
		if (!draftPointer) return published;
		const cached = draftViews.get(draftPointer);
		if (cached) return cached;
		const draftBlocks = await resolveDraftDecofile({ pointer: draftPointer });
		if (!draftBlocks) return published;
		const view = makeView(draftBlocks, true);
		draftViews.set(draftPointer, view);
		while (draftViews.size > MAX_DRAFT_VIEWS) {
			const oldest = draftViews.keys().next().value;
			if (oldest === undefined) break;
			draftViews.delete(oldest);
		}
		return view;
	};

	// Resolve a page path against a view — inside the draft override when set,
	// against the global decofile otherwise.
	const resolvePath = (view: View, path: string): Promise<DecoPageResult | null> =>
		view.override
			? runtime.withBlocksOverride(view.override, () => runtime.resolveDecoPage(path))
			: runtime.resolveDecoPage(path);

	/**
	 * Resolve `site.globalSections` for one storefront path. Multivariate Match
	 * (pathname / multi / …) sees `matcherCtx.path === pagePath`, so a section
	 * configured for `/dia-das-criancas` and `/infantil` appears on both and
	 * nowhere else — without duplicating the block onto Category + landing.
	 */
	const resolveGlobalSectionsForPath = (view: View, pagePath: string): Promise<FastStoreSection[]> => {
		if (!view.rawGlobalSections.length) return Promise.resolve([]);
		const path = normalizeMatcherPath(pagePath);
		const cached = view.globalSectionsByPath.get(path);
		if (cached) return cached;

		const matcherCtx: DecoMatcherContext = {
			path,
			// Origin is arbitrary — built-in pathname matchers use `path` only;
			// queryString/host matchers need a parseable absolute URL.
			url: `https://store.local${path}`,
		};

		const resolving = (async () => {
			const run = () => runtime.resolvePageSections(view.rawGlobalSections, matcherCtx);
			const resolved = view.override ? await runtime.withBlocksOverride(view.override, run) : await run();
			return toFastStoreSections(resolved);
		})();
		view.globalSectionsByPath.set(path, resolving);
		return resolving;
	};

	const resolveDoc = (view: View, page: IndexedPage): Promise<ResolvedDoc> => {
		const cached = view.cache.get(page.key);
		if (cached) return cached;

		const resolving = (async () => {
			const { block, docId, key, slug, type } = page;
			const result = await resolvePath(view, block.path!);
			if (!result || result.blockKey !== key) {
				throw new Error(
					`Deco page resolution mismatch for ${JSON.stringify(key)} at ${JSON.stringify(block.path)}: ${JSON.stringify(result?.blockKey ?? null)}`,
				);
			}

			state.resolvedDocuments++;
			const settings = settingsFor(block);
			// Page body only — global sections are composed per request path in
			// `composePageContent` so Match rules can differ across PLP slugs that
			// share one CMS document.
			const sections = toFastStoreSections(result.resolvedSections);

			return {
				id: docId,
				name: block.name ?? key,
				sections,
				settings,
				slug,
				sourceOrder: block.__cms?.sourceOrder ?? Number.MAX_SAFE_INTEGER,
				type,
			};
		})();
		view.cache.set(page.key, resolving);
		return resolving;
	};

	const toEntry = (doc: ResolvedDoc, accountName: string, storeId: string): ContentEntry => ({
		account: accountName,
		createdAt: STATIC_TIMESTAMP,
		createdBy: 'deco-cms',
		id: doc.id,
		name: doc.name,
		slug: doc.slug ?? '',
		storeId,
		updatedAt: STATIC_TIMESTAMP,
		updatedBy: 'deco-cms',
	});

	const composePageContent = async (view: View, doc: ResolvedDoc, matcherPath: string): Promise<PageContent> => {
		const globalSections = await resolveGlobalSectionsForPath(view, matcherPath);
		return {
			id: doc.id,
			name: doc.name,
			sections: [...noIndexSectionsFor(doc.settings), ...globalSections, ...doc.sections],
			settings: doc.settings,
			status: 'published',
			type: doc.type,
			versionId: null,
		};
	};

	const listEntries = async (
		contentType: string,
		accountName: string,
		storeId: string,
		draftPointer?: string,
	): Promise<EntriesList> => {
		const view = await getView(draftPointer);
		const docs = (
			await Promise.all(
				view.pages.filter((page) => page.type === contentType).map((page) => resolveDoc(view, page)),
			)
		).sort((left, right) => left.sourceOrder - right.sourceOrder);
		const entries = docs.map((doc) => toEntry(doc, accountName, storeId));
		return { entries, hasNextPage: false, totalItems: entries.length };
	};

	const getEntryById = async (
		entryId: string,
		draftPointer?: string,
		matcherPath?: string,
	): Promise<PageContent | null> => {
		const view = await getView(draftPointer);
		const page = view.byId.get(entryId);
		if (!page) return null;
		const doc = await resolveDoc(view, page);
		const pathForMatchers = matcherPath ?? doc.slug ?? page.block.path ?? '/';
		return composePageContent(view, doc, pathForMatchers);
	};

	const getEntryBySlug = async (
		contentType: string,
		slug: string,
		draftPointer?: string,
	): Promise<PageContent | null> => {
		const view = await getView(draftPointer);
		const normalized = normalizeMatcherPath(slug);
		const page = view.pages.find((candidate) => candidate.type === contentType && candidate.slug === normalized);
		if (page) {
			const doc = await resolveDoc(view, page);
			return composePageContent(view, doc, normalized);
		}

		// A CMS page of another type already owns this slug (e.g. a landing at `/1234`).
		// Never synthesize a cluster PLP over it — FastStore asked for `contentType` and
		// missed; stealing the route would hide the editor's page.
		if (view.pages.some((candidate) => candidate.slug === normalized)) return null;

		// PLP: answer the per-slug lookup with the generic template so FastStore takes its
		// `directMatch` path. Otherwise it falls back to `getMultipleContent`, whose list cache
		// is keyed WITHOUT the slug — the first category rendered in a 5-min window fixed the
		// URL-matched trim and Match rules for every other PLP (SEO descriptions vanished).
		// Only when no PLP declares a `template`, so this equals `findBestPLPTemplate`.
		if (contentType === 'plp') {
			const plps = view.pages.filter((candidate) => candidate.type === 'plp');
			const hasTemplates = plps.some((candidate) => {
				const template = settingsFor(candidate.block).template;
				return isRecord(template) && !!template.value;
			});
			if (plps.length && !hasTemplates) {
				const docs = await Promise.all(plps.map((candidate) => resolveDoc(view, candidate)));
				const generic = docs.sort((left, right) => left.sourceOrder - right.sourceOrder)[0];
				return composePageContent(view, generic, normalized);
			}
		}

		// No CMS page at this slug. If it's a bare numeric path (a legacy VTEX product-cluster
		// URL), synthesize a cluster PLP so it renders instead of 404ing — but only when VTEX
		// actually has that collection (empty IS breadcrumb ⇒ not a cluster, stay 404 so a
		// future `/1234` landing page is not confused with a collection). Only landing-page
		// lookups synthesize; `plp`/`pdp`/collection resolution is untouched. Global sections
		// are prepended just like `composePageContent` does for real pages (header/footer come
		// from the core's own global-sections injection).
		const cluster = contentType === 'landingPage' ? CLUSTER_SLUG_RE.exec(normalized) : null;
		if (cluster) {
			const clusterId = cluster[1];
			const clusterName = await resolveClusterName(clusterId);
			if (!clusterName) return null;

			const globalSections = await resolveGlobalSectionsForPath(view, normalized);
			return {
				id: `${CLUSTER_PAGE_ID_PREFIX}${clusterId}`,
				name: clusterName,
				sections: [...globalSections, ...clusterLandingSections(clusterId, clusterName)],
				settings: { seo: { slug: normalized, title: clusterName } },
				status: 'published',
				type: 'landingPage',
				versionId: null,
			};
		}
		return null;
	};

	return { getEntryById, getEntryBySlug, listEntries, reload: applyBlocks };
}

// FastStore v4 reads page content through a `@vtex/client-cp` (`ClientCP`) instance created in
// `@faststore/core/src/server/content/service.ts`. Patching the prototype re-points every call —
// `getEntry`, `getEntryBySlug`, `listEntries` (Data Plane) and their preview counterparts — at the
// local decofile instead of the remote CP. `ClientCP` fetches over axios (not `globalThis.fetch`),
// so this prototype patch is the interception point; the client is a module singleton, and a
// prototype patch applies retroactively even if the instance was already constructed.
function patchClientCP(handler: DecoCmsHandler): void {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const imported = require('@vtex/client-cp') as
		{ default?: { prototype: Record<PropertyKey, unknown> } } | { prototype: Record<PropertyKey, unknown> };
	const importedDefault = (imported as { default?: { prototype: Record<PropertyKey, unknown> } }).default;
	const ClientCP = importedDefault ?? (imported as { prototype: Record<PropertyKey, unknown> });
	const prototype = ClientCP.prototype as Record<PropertyKey, unknown>;
	if (prototype[CLIENT_PATCH_KEY]) return;

	const notFound = (what: string): Error =>
		// `service.ts` treats a message containing `404` as "content not found" and warns
		// instead of crashing the page — matching the real Data Plane's 404 behaviour.
		new Error(`Deco CMS adapter: 404 not found (${what})`);

	// Fast Preview: the `tryGetPreviewData` patch (deco-draft-next-patch.ts) hands
	// the `?__draft=` pointer to `@faststore/core` as `previewData.releaseId`,
	// which the content service forwards as `branchId`. When it parses as a draft
	// pointer, resolve against the pulled draft snapshot; otherwise (a real branch
	// id, or none) serve the published content the plain Data Plane calls return.
	const draftPointerOf = ({ branchId }: EntryPathParams): string | undefined =>
		branchId && parseDraftPointer(branchId) ? branchId : undefined;

	const listEntries = async (params: EntryPathParams): Promise<EntriesList> => {
		state.clientCalls++;
		const { accountName, contentType, storeId } = params;
		return handler.listEntries(contentType, accountName, storeId, draftPointerOf(params));
	};

	const getEntry = async (params: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = params.entryId
			? await handler.getEntryById(params.entryId, draftPointerOf(params), params.slug)
			: null;
		if (!page) throw notFound(`entry ${params.entryId}`);
		return params.contentType === 'plp' && params.slug ? trimUrlMatchedLists(page, params.slug) : page;
	};

	const getEntryBySlug = async (params: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = params.slug
			? await handler.getEntryBySlug(params.contentType, params.slug, draftPointerOf(params))
			: null;
		if (!page) throw notFound(`slug ${params.slug}`);
		return params.contentType === 'plp' && params.slug ? trimUrlMatchedLists(page, params.slug) : page;
	};

	prototype.listEntries = listEntries;
	prototype.listPreviewEntries = listEntries;
	prototype.getEntry = getEntry;
	prototype.previewEntryById = getEntry;
	prototype.getEntryBySlug = getEntryBySlug;
	prototype.previewEntryBySlug = getEntryBySlug;
	prototype[CLIENT_PATCH_KEY] = true;
}

// Mirrors scripts/deco/build-runtime.ts: each `.deco/blocks/<id>.json` file is
// one block, keyed by the URI-decoded stem. Kept in sync by hand because that
// script is a build tool and must not be pulled into the server bundle.
function blockIdFromFilename(filename: string): string {
	const stem = filename.replace(/\.json$/, '');
	try {
		return decodeURIComponent(stem);
	} catch {
		return stem;
	}
}

// Locate the source `.deco/blocks` the developer edits. FastStore dev copies the
// store into `.faststore/` and may run from there, so strip that segment and
// also walk up from cwd as a fallback. Never watch a copy under `.faststore`.
function resolveBlocksDir(): string | null {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const fs = require('node:fs') as typeof import('node:fs');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const path = require('node:path') as typeof import('node:path');
	const cwd = process.cwd();
	const candidates = [path.join(cwd.split(`${path.sep}.faststore`)[0], '.deco', 'blocks')];
	let dir = cwd;
	for (let depth = 0; depth < 8; depth++) {
		candidates.push(path.join(dir, '.deco', 'blocks'));
		const parent = path.dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	for (const candidate of candidates) {
		if (candidate.includes(`${path.sep}.faststore${path.sep}`)) continue;
		try {
			if (fs.statSync(candidate).isDirectory()) return candidate;
		} catch {
			// candidate does not exist — try the next one
		}
	}
	return null;
}

function readBlocksFromDir(blocksDir: string): Record<string, unknown> {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const fs = require('node:fs') as typeof import('node:fs');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const path = require('node:path') as typeof import('node:path');
	const files = fs
		.readdirSync(blocksDir)
		.filter((filename) => filename.endsWith('.json'))
		.sort();
	return Object.fromEntries(
		files.map((filename) => [
			blockIdFromFilename(filename),
			JSON.parse(fs.readFileSync(path.join(blocksDir, filename), 'utf8')),
		]),
	);
}

// Dev-only live-reload channel. Edited blocks are served fresh from memory (see the watcher
// below), so the browser only needs to be told to re-request. Rather than force a webpack
// recompile — slow, because touching any module in the section barrel's graph rebuilds
// ~2000 modules — we push a Server-Sent Event from a tiny side-port HTTP server that a
// dev-only client script (src/components/dev/deco-live-reload.ts) listens to. Returns a
// `notify` that tells every connected browser to reload.
function startLiveReloadServer(): () => void {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const http = require('node:http') as typeof import('node:http');
	const clients = new Set<import('node:http').ServerResponse>();
	// Derive the port from what FastStore serves on so parallel workspaces (each with its own
	// PORT) never collide; the client derives the same `+ 1` from `window.location.port`.
	const port = Number(process.env.PORT ?? 3000) + 1;

	const server = http.createServer((req, res) => {
		res.setHeader('Access-Control-Allow-Origin', '*');
		if (!req.url?.startsWith('/deco-live-reload')) {
			res.writeHead(404).end();
			return;
		}
		res.writeHead(200, {
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			'Content-Type': 'text/event-stream',
		});
		res.write('retry: 1000\n\n');
		clients.add(res);
		req.on('close', () => clients.delete(res));
	});
	server.on('error', (error) => console.error('[deco-cms] live-reload server error:', error));
	server.listen(port, () => console.log(`[deco-cms] live-reload SSE listening on :${port}`));
	// The dev server keeps the event loop alive; don't hold it open on this socket's account.
	server.unref();

	return () => {
		clients.forEach((res) => res.write('data: reload\n\n'));
	};
}

// Rewrite `.deco/blocks.gen.json` from the just-read source blocks. The Deco CMS editor (a
// separate Vite app) reads this file, so it must stay in sync as content is edited. Crucially
// this no longer touches the Next webpack graph: the Next build bundles the sibling
// `src/server/vendor/deco-blocks.json` (its own generated file), NOT this one — so writing it
// costs a Vite HMR in the CMS but no Next recompile. Mirrors build-runtime.ts's prettier
// formatting so the file matches byte-for-byte and does not churn. Best-effort: a write failure
// only means the CMS editor lags the in-memory blocks until the next `deco:runtime`.
async function writeBlocksGen(blocksDir: string, blocks: Record<string, unknown>): Promise<void> {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const fs = require('node:fs') as typeof import('node:fs');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const path = require('node:path') as typeof import('node:path');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const prettier = require('prettier') as typeof import('prettier');
	const genFile = path.join(blocksDir, '..', 'blocks.gen.json');
	const formatted = await prettier.format(JSON.stringify(blocks), {
		...(await prettier.resolveConfig(genFile)),
		parser: 'json',
	});
	fs.writeFileSync(genFile, formatted);
}

function startBlocksWatcher(handler: DecoCmsHandler): void {
	// Dev only: `faststore dev` sets NODE_ENV=development, build/start set
	// production, and unit tests never match — so no watcher leaks in those.
	if (process.env.NODE_ENV !== 'development') return;
	const blocksDir = resolveBlocksDir();
	if (!blocksDir) {
		console.warn('[deco-cms] could not locate .deco/blocks; live reload disabled');
		return;
	}

	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const fs = require('node:fs') as typeof import('node:fs');
	const notifyBrowser = startLiveReloadServer();
	let timer: ReturnType<typeof setTimeout> | null = null;
	const reload = (): void => {
		if (timer) clearTimeout(timer);
		// Debounce: an editor save can emit several events, and coalescing also
		// avoids reading a block mid-write (a bad parse just logs and retries).
		timer = setTimeout(() => {
			try {
				const blocks = readBlocksFromDir(blocksDir);
				handler.reload(blocks);
				// Page content is now fresh in memory — tell the browser to re-request right away.
				// This is a cheap SSE ping, not a webpack recompile (the old per-save rewrite of the
				// bundled blocks.gen.json is what cost ~6s; it no longer touches the Next bundle).
				notifyBrowser();
				// Keep `.deco/blocks.gen.json` in sync for the Deco CMS editor (a separate Vite app
				// that reads it). Async/best-effort so it never blocks the reload above.
				void writeBlocksGen(blocksDir, blocks).catch((error) =>
					console.error('[deco-cms] could not sync blocks.gen.json for the CMS editor:', error),
				);
				console.log(`[deco-cms] reloaded ${Object.keys(blocks).length} block(s) after change`);
			} catch (error) {
				console.error('[deco-cms] block reload failed; keeping previous content:', error);
			}
		}, 150);
	};

	// `persistent: false` keeps the watcher from holding the process open on its
	// own; it lives as long as the dev server does.
	const watcher = fs.watch(blocksDir, { persistent: false }, () => reload());
	watcher.on('error', (error) => console.error('[deco-cms] block watcher error:', error));
	console.log(`[deco-cms] watching ${blocksDir} for live block edits`);
}

export function installDecoCmsAdapter(): void {
	const globalState = globalThis as typeof globalThis & Record<string, unknown>;
	if (globalState[INSTALL_KEY]) return;

	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const runtime = require('./vendor/deco-cms.cjs') as DecoRuntime;
	// `vendor/deco-blocks.json` is generated by `deco:runtime` from `.deco/blocks/*.json` (see
	// build-runtime.ts). It is a real file — NOT a symlink to `.deco/blocks.gen.json` — so the
	// dev watcher can keep that gen file in sync for the CMS editor without changing this
	// bundled module (which would force a Next recompile). This static require bundles the
	// blocks into the server build, resolving in both the source tree and FastStore's copy.
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const blocks = require('./vendor/deco-blocks.json') as Record<string, unknown>;
	const handler = createDecoCmsHandler(blocks, runtime);
	globalState[HANDLER_KEY] = handler;

	patchClientCP(handler);
	// Teach Next's Pages Router to honour `?__draft=` (bypass the SSG cache and
	// hand the pointer to the client patch above). Best-effort — a failure just
	// leaves fast preview off, never breaks published rendering.
	patchNextPreviewForDraft();
	globalState[INSTALL_KEY] = true;
	console.log(`[deco-cms] serving FastStore Content Platform from ${Object.keys(blocks).length} block file(s)`);
	startBlocksWatcher(handler);
}

// Swap the served decofile in place. Exposed for the watcher's own reload path
// and for tests that assert edits take effect without reinstalling the adapter.
export function reloadDecoCmsBlocks(blocks: Record<string, unknown>): void {
	const globalState = globalThis as typeof globalThis & Record<string, unknown>;
	const handler = globalState[HANDLER_KEY] as DecoCmsHandler | undefined;
	if (!handler) throw new Error('Deco CMS adapter is not installed');
	handler.reload(blocks);
}

export function getDecoCmsAdapterStats() {
	return { ...state };
}
