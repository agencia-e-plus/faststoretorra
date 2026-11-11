/**
 * FastStore's content, served by Deco CMS v8 (`@decocms/blocks`).
 *
 * FastStore isn't ejected: it owns the Next.js app and reads every page through the VTEX
 * Content Platform client (`@vtex/client-cp`). This adapter patches that client so it answers
 * from the site's hosted Deco release instead (`createCMS({ blocks, site })`, content read at
 * runtime from `delivery.decocms.com`, nothing bundled). It is site-owned glue: neither FastStore
 * nor `@decocms/blocks` has a binding for it.
 *
 * What a request reads (the CMS fetch budget, `scripts/deco/deco-cms-adapter.test.ts`):
 * - the index (`latest.json`), loaded once per process and re-checked by the SDK in the
 *   background every `interval`;
 * - the page FastStore asks for (by slug, through a path map built from the index alone, or the
 *   one entry of a template type) and the blocks it references;
 * - the explicitly named config blocks: `site` (its `globalSections`) and the redirects block
 *   (src/server/deco-redirects.ts).
 * Never `client.list()`, never every block: listing a type (`listEntries`) reads the index's
 * entries, and only the entries FastStore then asks for are read. Each block body is fetched
 * once per hash (the SDK dedupes and keeps them), and every resolved page is kept per revision.
 */
import { patchNextPreviewForDraft } from './deco-draft-next-patch';
import { DECO_CMS_OPTIONS } from './deco-cms-options';
import { installRedirects, redirectsLoaded } from './deco-redirects';
import type { DecoClient, DecoCms, DecoError, DecoRuntime } from './deco-runtime';
import { testUrlPattern } from '../sdk/matcher/url';
import { fetchProductClusterName } from '../sdk/vtex/search/fetchProductClusterName';
import skipLazySchemaDefaults from './skip-lazy.generated.json';

// What a section block of the block map (.deco/index.ts) resolves to: the section to render (its
// v7 type name, `site/sections/X.tsx`) and its props.
type BlockDescriptor = { component: string; props: Record<string, unknown> };

// The shape FastStore's RenderSections consumes (resolves the component by `$componentKey ?? name`).
type FastStoreSection = { $componentKey: string; data: Record<string, unknown>; name: string };

type PageBlock = {
	__cms?: { sourceOrder?: number };
	__settings?: Record<string, unknown>;
	name?: string;
	path?: string;
	sections?: unknown[];
	seo?: Record<string, unknown>;
};

type ResolvedDoc = {
	id: string;
	name: string;
	sections: FastStoreSection[];
	settings: Record<string, unknown>;
	slug: string | null;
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

type EntriesList = { entries: ContentEntry[]; hasNextPage: boolean; totalItems: number };

// The already-parsed page content `@vtex/client-cp.getEntry` returns.
export type PageContent = {
	id: string;
	name: string;
	sections: FastStoreSection[];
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

const INSTALL_KEY = Symbol.for('faststore.decoCms.adapter');
const CLIENT_PATCH_KEY = Symbol.for('faststore.decoCms.clientPatch');
/** FastStore's template pages (PDP, PLP, search, 404, global sections, ...): `/__faststore-cms/<type>/<id>`. */
const SYNTHETIC_PATH_PREFIX = '/__faststore-cms/';
// Content Platform entries expose timestamps; nothing reads them, so a fixed value keeps the
// served payload stable.
const STATIC_TIMESTAMP = '1970-01-01T00:00:00.000Z';
/** The saved block holding `globalSections` (v7 type `site/apps/site.ts`). */
const SITE_BLOCK = 'site';
/** The content type whose page FastStore renders as the global shell (header, footer, ...). */
const GLOBAL_SECTIONS_TYPE = 'globalSections';
/**
 * Sections FastStore renders from the global sections only. Every page also lists the saved
 * `header` and `footer` so editors reach them from the page tree; rendered there too, they would
 * show twice.
 */
const GLOBAL_ONLY_SECTIONS = new Set(['Header', 'Footer']);
/**
 * Deco Studio's bridge (src/components/deco/studio-bridge.tsx), appended to the global sections so
 * it is on every page FastStore serves, server-rendered (two inline scripts, no markup).
 */
const STUDIO_BRIDGE_SECTION: FastStoreSection = {
	$componentKey: 'DecoStudio',
	data: { skipLazyLoadingSection: true },
	name: 'DecoStudio',
};
/** v7's per-section skip flag, still honoured if some content carries it. */
const FASTSTORE_SKIP_RENDER = '__faststoreSkipRender';

// Legacy VTEX product-cluster URLs (`/{clusterId}?map=productClusterIds`) have no FastStore
// route: cluster PLPs live as CMS landing pages at named slugs, so a bare numeric path is answered
// with a synthesized landing page carrying the same `SearchResult` cluster section, when VTEX has
// that collection.
const CLUSTER_SLUG_RE = /^\/(\d+)$/;
const CLUSTER_PAGE_ID_PREFIX = 'deco-legacy-cluster-';

export type ClusterNameResolver = (clusterId: string) => Promise<string | null>;

let resolveClusterName: ClusterNameResolver = fetchProductClusterName;

/** Test hook: swap the VTEX lookup so adapter tests stay offline. */
export const setClusterNameResolver = (resolver?: ClusterNameResolver): void => {
	resolveClusterName = resolver ?? fetchProductClusterName;
};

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
// (src/components/sections/no-index). FastStore's head has no per-page noindex input, so a page
// whose SEO says `noIndexing: true` gets this section first, server-rendered.
const NO_INDEX_COMPONENT = 'NoIndex';

function noIndexSectionsFor(settings: Record<string, unknown>): FastStoreSection[] {
	const seo = isRecord(settings.seo) ? settings.seo : undefined;
	if (!seo || seo.noIndexing !== true) return [];
	return [{ $componentKey: NO_INDEX_COMPONENT, data: { skipLazyLoadingSection: true }, name: NO_INDEX_COMPONENT }];
}

// Sections whose props carry a list of URL-matched entries of which the client renders at most
// one. The `DescriptionSEOPLP - Category` block holds every category's SEO text (~750KB);
// shipping all of them on every PLP bloated each page to ~1.7MB of HTML.
const URL_MATCHED_LIST_PROPS: Record<string, string> = { DescriptionSEOPLP: 'descriptionsSEOPLPs' };

// Same test the client runs (src/sdk/matcher + filterMatching): an entry survives when it has no
// URL matchers, or at least one URL matcher matches the path. Entries with a regex that fails to
// compile are kept so the client still decides them.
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
		try {
			return testUrlPattern(matcher.urlRegex as string, path);
		} catch {
			return true;
		}
	});
}

// PLP content is one template shared by every category URL, so the per-URL trim is applied to a
// copy at request time, from the slug FastStore passes along with the entry id.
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

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Sections rendered on the server (never wrapped in FastStore's ViewportObserver) when content
 * omits `skipLazyLoadingSection`: the schema half (`skipLazyLoadingSection.default === true`) is
 * computed by scripts/deco/build-runtime.ts from `.deco/schema.gen.json` and the block map, and
 * imported here so it ships inside the bundle. `ProductDetails` is the PDP's main section.
 */
const ALWAYS_SSR_SECTIONS = ['ProductDetails'];
const SKIP_LAZY_BY_SCHEMA_DEFAULT: ReadonlySet<string> = new Set([...skipLazySchemaDefaults, ...ALWAYS_SSR_SECTIONS]);

function applySectionDataDefaults(name: string, data: Record<string, unknown>): Record<string, unknown> {
	if (data.skipLazyLoadingSection !== undefined) return data;
	if (!SKIP_LAZY_BY_SCHEMA_DEFAULT.has(name)) return data;
	return { ...data, skipLazyLoadingSection: true };
}

/** The FastStore section key a v7 type name renders (`site/sections/Header.tsx` -> `Header`). */
export function sectionName(component: string): string {
	return /^site\/sections\/(.+)\.tsx$/.exec(component)?.[1] ?? component;
}

function isDescriptor(value: unknown): value is BlockDescriptor {
	return isRecord(value) && typeof value.component === 'string' && isRecord(value.props);
}

/**
 * Resolved section descriptors in FastStore's shape. `contentType` decides whether the header and
 * footer render (only on the global sections page). Empty slots (a variant with no matching rule)
 * and v7's skip-render flag drop out.
 */
function toFastStoreSections(resolved: unknown, contentType: string): FastStoreSection[] {
	if (!Array.isArray(resolved)) return [];
	return resolved
		.filter(isDescriptor)
		.filter(({ component, props }) => {
			if (props[FASTSTORE_SKIP_RENDER] === true) return false;
			return contentType === GLOBAL_SECTIONS_TYPE || !GLOBAL_ONLY_SECTIONS.has(sectionName(component));
		})
		.map(({ component, props }) => {
			const name = sectionName(component);
			const { [FASTSTORE_SKIP_RENDER]: _skipRender, ...data } = props;
			return { $componentKey: name, data: applySectionDataDefaults(name, data), name };
		});
}

/** A page's content type, from its path: the declared field a site-editor save always keeps. */
export function contentTypeOfPath(path: string): string | null {
	if (!path.startsWith('/')) return null;
	if (!path.startsWith(SYNTHETIC_PATH_PREFIX)) return path === '/' ? 'home' : 'landingPage';
	return path.slice(SYNTHETIC_PATH_PREFIX.length).split('/')[0] || null;
}

/** The id FastStore addresses a page by: a template's FastStore document id, else its block name. */
function docIdOf(name: string, path: string): string {
	if (!path.startsWith(SYNTHETIC_PATH_PREFIX)) return name;
	return path.slice(SYNTHETIC_PATH_PREFIX.length).split('/')[1] || name;
}

function settingsFor(block: PageBlock): Record<string, unknown> {
	// `__settings` is FastStore's imported page settings; `seo` is what the editor's SEO form
	// edits, so its fields win over the imported ones (otherwise an SEO edit never renders).
	const imported = isRecord(block.__settings) ? block.__settings : {};
	const settings: Record<string, unknown> = isRecord(block.seo)
		? { ...imported, seo: { ...(isRecord(imported.seo) ? imported.seo : {}), ...block.seo } }
		: imported;
	// `path` is the route, so the SEO slug FastStore gets (canonical, og:url) mirrors it. Template
	// pages are skipped: their path is an internal placeholder.
	if (isRecord(settings.seo) && typeof block.path === 'string' && !block.path.startsWith(SYNTHETIC_PATH_PREFIX)) {
		return { ...settings, seo: { ...settings.seo, slug: block.path } };
	}
	return settings;
}

function normalizeSlug(slugOrPath: string): string {
	return slugOrPath.startsWith('/') ? slugOrPath : `/${slugOrPath}`;
}

function errorMessage(error: DecoError): string {
	return `${error.code} at ${JSON.stringify(error.path)}: ${error.message}`;
}

/** What the index says about one page. */
type IndexedPage = { docId: string; name: string; path: string; type: string };

/** One revision of the content (the release's, or a draft's), and what was resolved from it. */
type View = {
	client: DecoClient;
	byId: Map<string, IndexedPage>;
	/** `<type> <path>` -> page. */
	bySlug: Map<string, IndexedPage>;
	/** Every page path, whatever its type. */
	paths: Set<string>;
	byType: Map<string, IndexedPage[]>;
	hasSiteBlock: boolean;
	docs: Map<string, Promise<ResolvedDoc>>;
	globalSections: Promise<FastStoreSection[]> | null;
};

export type DecoCmsHandler = {
	getEntryById(entryId: string, draftPointer?: string | null, slug?: string): Promise<PageContent | null>;
	getEntryBySlug(contentType: string, slug: string, draftPointer?: string | null): Promise<PageContent | null>;
	listEntries(
		contentType: string,
		accountName: string,
		storeId: string,
		draftPointer?: string | null,
	): Promise<EntriesList>;
};

/** Views kept per process: the current release and the one before it, plus a few drafts. */
const MAX_RELEASE_VIEWS = 2;
const MAX_DRAFT_VIEWS = 3;
/**
 * One preview load asks for a draft many times at once (the page, then Next's data prefetch of
 * every link on it). A draft's view is shared per pointer and revision for this long, in flight
 * included, so an edit under an unchanged pointer still shows on the next load.
 */
const DRAFT_VIEW_TTL_MS = 5_000;

export function createDecoCmsHandler(cms: DecoCms): DecoCmsHandler {
	const releaseViews = new Map<string, Promise<View>>();
	const draftViews = new Map<string, { at: number; view: Promise<View> }>();

	const buildView = async (client: DecoClient): Promise<View> => {
		// The index alone: names, types and paths of every saved block, no body read.
		const [entries, error] = await client.entries();
		if (error) throw new Error(`Deco index could not be read: ${errorMessage(error)}`);
		const view: View = {
			client,
			byId: new Map(),
			bySlug: new Map(),
			paths: new Set(),
			byType: new Map(),
			hasSiteBlock: false,
			docs: new Map(),
			globalSections: null,
		};
		for (const entry of entries) {
			if (entry.name === SITE_BLOCK) view.hasSiteBlock = true;
			if (entry.type !== 'page' || typeof entry.path !== 'string') continue;
			const type = contentTypeOfPath(entry.path);
			if (!type) continue;
			const page: IndexedPage = {
				docId: docIdOf(entry.name, entry.path),
				name: entry.name,
				path: entry.path,
				type,
			};
			view.byId.set(page.docId, page);
			const slugKey = `${type} ${entry.path}`;
			// Entries come in code-unit order of name, so the same page wins a path conflict everywhere.
			if (!view.bySlug.has(slugKey)) view.bySlug.set(slugKey, page);
			view.paths.add(entry.path);
			view.byType.set(type, [...(view.byType.get(type) ?? []), page]);
		}
		return view;
	};

	const remember = <K, V>(map: Map<K, V>, key: K, value: V, max: number): void => {
		map.set(key, value);
		while (map.size > max) map.delete(map.keys().next().value as K);
	};

	const releaseView = async (): Promise<View> => {
		const client = cms.forRelease();
		const revision = await client.revision();
		let view = releaseViews.get(revision);
		if (!view) {
			view = buildView(client);
			remember(releaseViews, revision, view, MAX_RELEASE_VIEWS);
			view.catch(() => releaseViews.get(revision) === view && releaseViews.delete(revision));
		}
		return view;
	};

	const draftView = async (pointer: string): Promise<View> => {
		const client = cms.forDraft(pointer);
		const revision = await client.revision();
		const key = `${pointer}\n${revision}`;
		const now = Date.now();
		draftViews.forEach((entry, k) => now - entry.at > DRAFT_VIEW_TTL_MS && draftViews.delete(k));
		const held = draftViews.get(key);
		if (held) return held.view;
		const view = buildView(client);
		remember(draftViews, key, { at: now, view }, MAX_DRAFT_VIEWS);
		view.catch(() => draftViews.get(key)?.view === view && draftViews.delete(key));
		return view;
	};

	// The view a request reads: the release, or the draft a pointer names. A draft that can't load
	// (expired token, unreachable Studio) renders the release, as v7 did, rather than an error.
	const read = async (draftPointer?: string | null): Promise<View> => {
		if (draftPointer) {
			try {
				return await draftView(draftPointer);
			} catch (error) {
				console.warn(
					'[deco-cms] draft could not load; serving the release:',
					(error as Error)?.message ?? error,
				);
			}
		}
		return releaseView();
	};

	/** `site.globalSections`: one explicitly named config block, resolved once per revision. */
	const resolveGlobalSections = (view: View): Promise<FastStoreSection[]> => {
		if (!view.hasSiteBlock) return Promise.resolve([]);
		if (!view.globalSections) {
			const resolving = view.client.resolve<{ globalSections?: unknown }>(SITE_BLOCK).then(([value, error]) => {
				if (error) throw new Error(`Deco global sections failed to resolve: ${errorMessage(error)}`);
				return toFastStoreSections(value?.globalSections, GLOBAL_SECTIONS_TYPE);
			});
			view.globalSections = resolving;
			resolving.catch(() => view.globalSections === resolving && (view.globalSections = null));
		}
		return view.globalSections;
	};

	const resolveDoc = (view: View, page: IndexedPage): Promise<ResolvedDoc> => {
		const cached = view.docs.get(page.name);
		if (cached) return cached;
		const resolving = (async () => {
			// The saved page (references expanded, nothing run) for what the resolved page drops
			// (FastStore's imported `__settings`), and the page resolved for its sections. Same
			// bodies: the SDK fetches each block once.
			const [[raw, rawError], [resolved, error]] = await Promise.all([
				view.client.resolve<PageBlock>(page.name, { run: false }),
				view.client.resolve<{ sections?: unknown }>(page.name),
			]);
			const failure = rawError ?? error;
			if (failure) {
				throw new Error(
					`Deco page ${JSON.stringify(page.name)} at ${JSON.stringify(page.path)} failed to resolve: ${errorMessage(failure)}`,
				);
			}
			const block = isRecord(raw) ? (raw as PageBlock) : {};
			return {
				id: page.docId,
				name: typeof block.name === 'string' ? block.name : page.name,
				sections: toFastStoreSections(resolved?.sections, page.type),
				settings: settingsFor({ ...block, path: page.path }),
				slug: page.path,
				type: page.type,
			};
		})();
		view.docs.set(page.name, resolving);
		// A failed resolve isn't kept: the next request tries again.
		resolving.catch(() => view.docs.get(page.name) === resolving && view.docs.delete(page.name));
		return resolving;
	};

	const composePageContent = async (view: View, doc: ResolvedDoc): Promise<PageContent> => {
		const globalSections = await resolveGlobalSections(view);
		return {
			id: doc.id,
			name: doc.name,
			sections: [
				...noIndexSectionsFor(doc.settings),
				...globalSections,
				...doc.sections,
				...(doc.type === GLOBAL_SECTIONS_TYPE ? [STUDIO_BRIDGE_SECTION] : []),
			],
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
		draftPointer?: string | null,
	): Promise<EntriesList> => {
		// From the index alone: FastStore then asks for the entries it needs, one by one.
		const view = await read(draftPointer);
		const entries = (view.byType.get(contentType) ?? []).map(
			(page): ContentEntry => ({
				account: accountName,
				createdAt: STATIC_TIMESTAMP,
				createdBy: 'deco-cms',
				id: page.docId,
				name: page.name,
				// As v7 listed them: the page's path, a template's synthetic one included.
				slug: page.path,
				storeId,
				updatedAt: STATIC_TIMESTAMP,
				updatedBy: 'deco-cms',
			}),
		);
		return { entries, hasNextPage: false, totalItems: entries.length };
	};

	const getEntryById = async (entryId: string, draftPointer?: string | null): Promise<PageContent | null> => {
		const view = await read(draftPointer);
		const page = view.byId.get(entryId);
		if (!page) return null;
		return composePageContent(view, await resolveDoc(view, page));
	};

	const getEntryBySlug = async (
		contentType: string,
		slug: string,
		draftPointer?: string | null,
	): Promise<PageContent | null> => {
		const view = await read(draftPointer);
		const normalized = normalizeSlug(slug);
		const page = view.bySlug.get(`${contentType} ${normalized}`);
		if (page) return composePageContent(view, await resolveDoc(view, page));

		// A CMS page of another type already owns this slug: never synthesize over it.
		if (view.paths.has(normalized)) return null;

		const cluster = contentType === 'landingPage' ? CLUSTER_SLUG_RE.exec(normalized) : null;
		if (!cluster) return null;
		const clusterId = cluster[1];
		const clusterName = await resolveClusterName(clusterId);
		if (!clusterName) return null;
		const globalSections = await resolveGlobalSections(view);
		return {
			id: `${CLUSTER_PAGE_ID_PREFIX}${clusterId}`,
			name: clusterName,
			sections: [...globalSections, ...clusterLandingSections(clusterId, clusterName)],
			settings: { seo: { slug: normalized, title: clusterName } },
			status: 'published',
			type: 'landingPage',
			versionId: null,
		};
	};

	return { getEntryById, getEntryBySlug, listEntries };
}

// FastStore v4 reads page content through a `@vtex/client-cp` (`ClientCP`) instance created in
// `@faststore/core/src/server/content/service.ts`. Patching the prototype re-points every call
// (`getEntry`, `getEntryBySlug`, `listEntries` and their preview counterparts) at the CMS. A
// prototype patch applies even if the instance was already constructed.
function patchClientCP(handler: DecoCmsHandler, runtime: DecoRuntime): void {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const imported = require('@vtex/client-cp') as
		| { default?: { prototype: Record<PropertyKey, unknown> } }
		| { prototype: Record<PropertyKey, unknown> };
	const ClientCP =
		(imported as { default?: { prototype: Record<PropertyKey, unknown> } }).default ??
		(imported as { prototype: Record<PropertyKey, unknown> });
	const prototype = ClientCP.prototype;
	if (prototype[CLIENT_PATCH_KEY]) return;

	// `service.ts` treats a message containing `404` as "content not found".
	const notFound = (what: string): Error => new Error(`Deco CMS adapter: 404 not found (${what})`);

	// Draft preview: the Next route-module patch (deco-draft-next-patch.ts) hands a pointer the
	// CMS accepted for the request's host to FastStore as signed `previewData.releaseId`, which
	// the content service forwards as `branchId`. Anything else reads the release.
	const draftPointerOf = ({ branchId }: EntryPathParams): string | null =>
		branchId && runtime.parseDraftPointer(branchId) ? branchId : null;

	// FastStore's redirect matcher runs synchronously after a page's content reads: on a cold
	// process, the first reads wait for the redirect rules too (src/server/deco-redirects.ts).
	const listEntries = async (params: EntryPathParams): Promise<EntriesList> => {
		await redirectsLoaded();
		return handler.listEntries(params.contentType, params.accountName, params.storeId, draftPointerOf(params));
	};

	const getEntry = async (params: EntryPathParams): Promise<PageContent> => {
		await redirectsLoaded();
		const page = params.entryId ? await handler.getEntryById(params.entryId, draftPointerOf(params)) : null;
		if (!page) throw notFound(`entry ${params.entryId}`);
		return params.contentType === 'plp' && params.slug ? trimUrlMatchedLists(page, params.slug) : page;
	};

	const getEntryBySlug = async (params: EntryPathParams): Promise<PageContent> => {
		await redirectsLoaded();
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

/** Install the adapter once per process (src/components/index.tsx calls it on the server). */
export function installDecoCmsAdapter(): void {
	const globalState = globalThis as typeof globalThis & Record<PropertyKey, unknown>;
	if (globalState[INSTALL_KEY]) return;
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const runtime = require('./vendor/deco-cms.cjs') as DecoRuntime;
	// `createCMS` keeps one instance per site and process: the index and every block body are
	// held once, whoever reads them (pages, redirects, the draft patch).
	const cms = runtime.createCMS({ blocks: runtime.blocks, ...DECO_CMS_OPTIONS });
	patchClientCP(createDecoCmsHandler(cms), runtime);
	installRedirects(cms, runtime);
	patchNextPreviewForDraft({
		draftPointer: (request) => cms.draftPointer(request),
		draftCookie: (request) => cms.draftCookie(request),
		// The index read every page needs anyway (memoised); a failed read answers false.
		releaseReady: () =>
			cms
				.forRelease()
				.revision()
				.then(
					() => true,
					() => false,
				),
	});
	globalState[INSTALL_KEY] = true;
	console.log(`[deco-cms] serving FastStore content from the Deco CMS site "${DECO_CMS_OPTIONS.site}"`);
}
