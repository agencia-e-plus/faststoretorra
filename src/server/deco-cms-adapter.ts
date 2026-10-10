import type { Blocks, Client, CMS, CMSError, DraftPointer, Snapshot } from '@decocms/blocks';

import { draftPointerForBranch, patchNextPreviewForDraft } from './deco-draft-next-patch';
import { testUrlPattern } from '../sdk/matcher/url';
import { fetchProductClusterName } from '../sdk/vtex/search/fetchProductClusterName';
import skipLazySchemaDefaults from './skip-lazy.generated.json';

// What a section block of the block map (.deco/index.ts) resolves to: the FastStore section
// to render and its props.
type BlockDescriptor = { component: string; props: Record<string, unknown> };

// The shape FastStore's RenderSections consumes (resolves the component by
// `$componentKey ?? name`).
type FastStoreSection = { $componentKey: string; data: Record<string, unknown>; name: string };

// What src/server/vendor/deco-cms.cjs exports (scripts/deco/runtime-entry.ts).
export type DecoRuntime = {
	blocks: Blocks;
	createCMS: (config: Parameters<typeof import('@decocms/blocks').createCMS>[0]) => CMS;
	parseDraftPointer: (raw: string) => DraftPointer | null;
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

// The saved block `site` (type `global-sections`, v7 name `site/apps/site.ts`) may carry
// `globalSections` — sections the editor wants on top of every storefront page.
const GLOBAL_SECTIONS_TYPES = new Set(['global-sections', 'site/apps/site.ts']);
const SITE_BLOCK_ID = 'site';

/**
 * The most the `CMS` block's `preview.hosts` may allow drafts on (`createCMS({ preview })`):
 * the store's own domains, which v7 shipped built in, and the dev server. Content can only
 * narrow it; allowing another host takes a code change.
 */
export const PREVIEW_HOST_CAP = ['torrafaststore.vtex.app', 'faststore.lojastorra.com.br', 'localhost', '127.0.0.1'];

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

function isDescriptor(value: unknown): value is BlockDescriptor {
	return isRecord(value) && typeof value.component === 'string' && isRecord(value.props);
}

// Map resolved section descriptors to the shape FastStore renders, dropping the ones flagged
// for skip-render (global sections referenced inside a page tree) and the empty slots a
// variant with no matching rule leaves.
function toFastStoreSections(resolved: unknown): FastStoreSection[] {
	if (!Array.isArray(resolved)) return [];
	return resolved
		.filter(isDescriptor)
		.filter(({ props }) => props[FASTSTORE_SKIP_RENDER] !== true)
		.map(({ component: name, props }) => {
			const { [FASTSTORE_SKIP_RENDER]: _skipRender, ...data } = props;
			return { $componentKey: name, data: applySectionDataDefaults(name, data), name };
		});
}

function contentTypeFor(page: PageBlock): string | null {
	if (page.__cms?.contentType) return page.__cms.contentType;
	if (!page.path) return null;
	if (!page.path.startsWith(SYNTHETIC_PATH_PREFIX)) return page.path === '/' ? 'home' : 'landingPage';
	// The importer writes template pages at `/__faststore-cms/<contentType>/<documentId>`. `path`
	// is a declared field, so it survives a site-editor save even if the undeclared `__cms` doesn't.
	return page.path.slice(SYNTHETIC_PATH_PREFIX.length).split('/')[0] || null;
}

function settingsFor(block: PageBlock): Record<string, unknown> {
	// `__settings` is FastStore's imported page settings; `seo` is what the editor's SEO form
	// edits, so its fields win over the imported ones (otherwise an SEO edit never renders).
	const imported = block.__settings ?? {};
	const settings: Record<string, unknown> = isRecord(block.seo)
		? { ...imported, seo: { ...(isRecord(imported.seo) ? imported.seo : {}), ...block.seo } }
		: imported;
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
	/** What to resolve, when not the saved block `key`: a page that only a draft has. */
	target?: PageBlock;
	type: string;
};

export type DecoCmsHandler = {
	// `draftPointer` is a pointer `cms.draftPointer` allowed: it resolves against that draft (its
	// changes over the release) instead; omitted, or a draft that can't load → the release.
	// `matcherPath` is the storefront URL the request is for (PLP templates share one CMS doc
	// across many slugs).
	getEntryById(entryId: string, draftPointer?: string | null, matcherPath?: string): Promise<PageContent | null>;
	getEntryBySlug(contentType: string, slug: string, draftPointer?: string | null): Promise<PageContent | null>;
	listEntries(
		contentType: string,
		accountName: string,
		storeId: string,
		draftPointer?: string | null,
	): Promise<EntriesList>;
	// Swap the release in place without restarting the process. Used by the
	// dev-only `.deco/blocks` watcher so edits are served immediately.
	reload(blocks: Record<string, unknown>): void;
	/** The CMS this handler reads through (the draft patch asks it about requests). */
	cms: CMS;
	/** Settles once the release is loaded, so `cms.settings()` reads the `CMS` block. */
	ready: Promise<void>;
};

function normalizeMatcherPath(slugOrPath: string): string {
	return slugOrPath.startsWith('/') ? slugOrPath : `/${slugOrPath}`;
}

/** The saved block holding `globalSections` in a blocks map (published or draft), if any. */
function globalSectionsBlockId(blocks: Record<string, unknown>): string | null {
	const typed = Object.entries(blocks).find(
		([, value]) =>
			isRecord(value) &&
			typeof value.__resolveType === 'string' &&
			GLOBAL_SECTIONS_TYPES.has(value.__resolveType),
	);
	if (typed) return typed[0];
	return isRecord(blocks[SITE_BLOCK_ID]) ? SITE_BLOCK_ID : null;
}

/** The CMS page index (in content order) of a blocks map. */
function indexPages(blocks: Record<string, unknown>): IndexedPage[] {
	return Object.entries(blocks)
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
}

function cmsErrorMessage(error: CMSError): string {
	return `${error.code} at ${JSON.stringify(error.path)}: ${error.message}`;
}

/**
 * `preview.draftHosts` from `DECO_PREVIEW_API_DOMAINS` (comma-separated), the env the SDK read
 * itself before 8.1.0-next.7. Unset or empty keeps the SDK's defaults.
 */
function draftHostsFromEnv(): { draftHosts?: string[] } {
	const hosts = (process.env.DECO_PREVIEW_API_DOMAINS ?? '')
		.split(',')
		.map((host) => host.trim().toLowerCase())
		.filter(Boolean);
	return hosts.length > 0 ? { draftHosts: hosts } : {};
}

/** The type of the saved pages (`website/pages/Page.tsx`). */
const PAGE_TYPE = 'website/pages/Page.tsx';

export function createDecoCmsHandler(initial: Snapshot, runtime: DecoRuntime): DecoCmsHandler {
	// The release: the content this build bundled, swapped in place by the dev watcher. Drafts
	// aren't this loader's business: `cms.forDraft(pointer)` fetches the draft's changes from the
	// Studio and layers them over this release.
	let release = initial;
	const cms = runtime.createCMS({
		blocks: runtime.blocks,
		content: { load: async () => release },
		// Draft pointers come only from the draft hosts (`.decocms.com` and loopback by default;
		// `DECO_PREVIEW_API_DOMAINS` replaces the list). The SDK reads no env, so the site does.
		preview: { hosts: PREVIEW_HOST_CAP, ...draftHostsFromEnv() },
		// v7 sent no Deco telemetry from this store; OTLP export stays off until it's wanted.
		telemetry: false,
	});
	// `cms.settings()` (and so `cms.draftPointer`'s host check) reads the release the CMS last
	// loaded; before the first load it answers with code's cap alone. Load it now, so a draft
	// request that arrives before any page read is still judged by the `CMS` block.
	const ready = cms
		.forRelease()
		.revision()
		.then(() => undefined);

	// A resolution "view" over one content revision: the page index (the page's `__cms` /
	// `__settings` are read raw, and FastStore addresses pages by ids derived from their saved
	// names), a memoised resolve cache, and the resolved global sections.
	type View = {
		byId: Map<string, IndexedPage>;
		cache: Map<string, Promise<ResolvedDoc>>;
		globalSections: Promise<FastStoreSection[]> | null;
		globalSectionsId: string | null;
		pages: IndexedPage[];
	};
	const newView = (pages: IndexedPage[], globalSectionsId: string | null): View => ({
		byId: new Map(pages.map((page) => [page.docId, page])),
		cache: new Map(),
		globalSections: null,
		globalSectionsId,
		pages,
	});

	// The release's view, rebuilt when the release changes (a revision never changes).
	let releaseView: { snapshot: Snapshot; view: View } | null = null;
	const viewOfRelease = (): View => {
		if (releaseView?.snapshot !== release) {
			releaseView = {
				snapshot: release,
				view: newView(indexPages(release.blocks), globalSectionsBlockId(release.blocks)),
			};
		}
		return releaseView.view;
	};

	type Read = { client: Client; view: View };

	/**
	 * A draft's view. The SDK hands out blocks, not names, so the index is the release's pages
	 * read through the draft client by name (an edit shows, a deleted page drops out, ids stay
	 * the release's), plus the draft's pages at a type and path no release page has: pages
	 * created on the branch, resolved by value. Built per request, since a draft link keeps
	 * showing the branch's latest changes.
	 */
	const viewOfDraft = async (client: Client): Promise<View> => {
		const base = viewOfRelease();
		const kept = await Promise.all(
			base.pages.map(async (page): Promise<IndexedPage | null> => {
				const [block, error] = await client.resolve<PageBlock>(page.key, { run: false });
				if (error || !isRecord(block)) return null;
				const type = contentTypeFor(block);
				if (type === null || typeof block.path !== 'string') return null;
				return { ...page, block, slug: slugFor(block), type };
			}),
		);
		const pages = kept.filter((page): page is IndexedPage => page !== null);
		const [listed, error] = await client.list<PageBlock>(PAGE_TYPE, { run: false });
		if (error) throw new Error(`Deco draft pages failed to list: ${cmsErrorMessage(error)}`);
		const known = new Set(pages.map((page) => `${page.type} ${page.slug}`));
		for (const block of listed) {
			const type = contentTypeFor(block);
			if (type === null || typeof block.path !== 'string' || known.has(`${type} ${block.path}`)) continue;
			known.add(`${type} ${block.path}`);
			const key = `draft:${type}:${block.path}`;
			pages.push({ block, docId: docIdFor(key, block), key, slug: slugFor(block), target: block, type });
		}
		return newView(pages, base.globalSectionsId);
	};

	// A draft's view costs ~300 ms of CPU and tens of MB (every release page is resolved through
	// the draft client), and one preview page load asks for it many times at once: the page, then
	// Next's data prefetch of every link on it, all in preview mode. Views are shared per draft
	// pointer and revision (the release's revision plus the draft's etag or pointer version, so
	// a published release or a new draft version builds a new one), in flight included, and
	// kept DRAFT_VIEW_TTL_MS so an edit under an unchanged pointer still shows on the next load.
	const DRAFT_VIEW_TTL_MS = 5_000;
	const draftViews = new Map<string, { at: number; view: Promise<View> }>();
	const sharedViewOfDraft = (pointer: string, revision: string, client: Client): Promise<View> => {
		const key = `${pointer}\n${revision}`;
		const now = Date.now();
		draftViews.forEach((entry, k) => {
			if (now - entry.at > DRAFT_VIEW_TTL_MS) draftViews.delete(k);
		});
		const held = draftViews.get(key);
		if (held) return held.view;
		const view = viewOfDraft(client);
		draftViews.set(key, { at: now, view });
		view.catch(() => draftViews.delete(key));
		return view;
	};

	// The client and view a request reads: the release, or the draft a pointer names. A draft
	// that can't load (expired token, unreachable Studio, a host outside the preview sources)
	// degrades to the release, as it did in v7, rather than breaking the page.
	const read = async (draftPointer?: string | null): Promise<Read> => {
		if (draftPointer) {
			const client = cms.forDraft(draftPointer);
			try {
				const revision = await client.revision();
				return { client, view: await sharedViewOfDraft(draftPointer, revision, client) };
			} catch (error) {
				console.warn(
					'[deco-cms] draft could not load; serving the release:',
					(error as CMSError)?.message ?? error,
				);
			}
		}
		return { client: cms.forRelease(), view: viewOfRelease() };
	};

	/** `site.globalSections`, resolved once per revision. */
	const resolveGlobalSections = ({ client, view }: Read): Promise<FastStoreSection[]> => {
		if (!view.globalSectionsId) return Promise.resolve([]);
		view.globalSections ??= client
			.resolve<{ globalSections?: unknown }>(view.globalSectionsId)
			.then(([value, error]) => {
				if (error) throw new Error(`Deco global sections failed to resolve: ${cmsErrorMessage(error)}`);
				return toFastStoreSections(value?.globalSections);
			});
		return view.globalSections;
	};

	const resolveDoc = ({ client, view }: Read, page: IndexedPage): Promise<ResolvedDoc> => {
		const cached = view.cache.get(page.key);
		if (cached) return cached;

		const resolving = (async () => {
			const { block, docId, key, slug, target, type } = page;
			const [resolved, error] = await client.resolve<{ sections?: unknown }>(target ?? key);
			if (error) {
				throw new Error(
					`Deco page ${JSON.stringify(key)} at ${JSON.stringify(block.path)} failed to resolve: ${cmsErrorMessage(error)}`,
				);
			}

			state.resolvedDocuments++;
			const settings = settingsFor(block);
			// Page body only — global sections are composed per request in `composePageContent`.
			const sections = toFastStoreSections(resolved.sections);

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
		// A failed resolve isn't cached: the next request tries again.
		resolving.catch(() => {
			if (view.cache.get(page.key) === resolving) view.cache.delete(page.key);
		});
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

	const composePageContent = async (reading: Read, doc: ResolvedDoc): Promise<PageContent> => {
		const globalSections = await resolveGlobalSections(reading);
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
		draftPointer?: string | null,
	): Promise<EntriesList> => {
		const reading = await read(draftPointer);
		const docs = (
			await Promise.all(
				reading.view.pages.filter((page) => page.type === contentType).map((page) => resolveDoc(reading, page)),
			)
		).sort((left, right) => left.sourceOrder - right.sourceOrder);
		const entries = docs.map((doc) => toEntry(doc, accountName, storeId));
		return { entries, hasNextPage: false, totalItems: entries.length };
	};

	const getEntryById = async (
		entryId: string,
		draftPointer?: string | null,
		_matcherPath?: string,
	): Promise<PageContent | null> => {
		const reading = await read(draftPointer);
		const page = reading.view.byId.get(entryId);
		if (!page) return null;
		const doc = await resolveDoc(reading, page);
		return composePageContent(reading, doc);
	};

	const getEntryBySlug = async (
		contentType: string,
		slug: string,
		draftPointer?: string | null,
	): Promise<PageContent | null> => {
		const reading = await read(draftPointer);
		const { view } = reading;
		const normalized = normalizeMatcherPath(slug);
		const page = view.pages.find((candidate) => candidate.type === contentType && candidate.slug === normalized);
		if (page) {
			const doc = await resolveDoc(reading, page);
			return composePageContent(reading, doc);
		}

		// A CMS page of another type already owns this slug (e.g. a landing at `/1234`).
		// Never synthesize a cluster PLP over it — FastStore asked for `contentType` and
		// missed; stealing the route would hide the editor's page.
		if (view.pages.some((candidate) => candidate.slug === normalized)) return null;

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

			const globalSections = await resolveGlobalSections(reading);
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

	const reload = (blocks: Record<string, unknown>): void => {
		// A new revision, so every view (and its caches) starts over.
		release = {
			revision: `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`,
			blocks,
			aliases: initial.aliases,
		};
	};

	return { cms, getEntryById, getEntryBySlug, listEntries, ready, reload };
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
		| { default?: { prototype: Record<PropertyKey, unknown> } }
		| { prototype: Record<PropertyKey, unknown> };
	const importedDefault = (imported as { default?: { prototype: Record<PropertyKey, unknown> } }).default;
	const ClientCP = importedDefault ?? (imported as { prototype: Record<PropertyKey, unknown> });
	const prototype = ClientCP.prototype as Record<PropertyKey, unknown>;
	if (prototype[CLIENT_PATCH_KEY]) return;

	const notFound = (what: string): Error =>
		// `service.ts` treats a message containing `404` as "content not found" and warns
		// instead of crashing the page — matching the real Data Plane's 404 behaviour.
		new Error(`Deco CMS adapter: 404 not found (${what})`);

	// Fast Preview: the `tryGetPreviewData` patch (deco-draft-next-patch.ts) hands
	// `@faststore/core` a request token as `previewData.releaseId`, which the content
	// service forwards as `branchId`. The token resolves to the pointer `cms.draftPointer`
	// allowed for that request (or none: the release). Any other branch id, or none,
	// serves the published content the plain Data Plane calls return.
	const draftPointerOf = async ({ branchId }: EntryPathParams): Promise<string | null> =>
		(await draftPointerForBranch(branchId)) ?? null;

	const listEntries = async (params: EntryPathParams): Promise<EntriesList> => {
		state.clientCalls++;
		const { accountName, contentType, storeId } = params;
		return handler.listEntries(contentType, accountName, storeId, await draftPointerOf(params));
	};

	const getEntry = async (params: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = params.entryId
			? await handler.getEntryById(params.entryId, await draftPointerOf(params), params.slug)
			: null;
		if (!page) throw notFound(`entry ${params.entryId}`);
		return params.contentType === 'plp' && params.slug ? trimUrlMatchedLists(page, params.slug) : page;
	};

	const getEntryBySlug = async (params: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = params.slug
			? await handler.getEntryBySlug(params.contentType, params.slug, await draftPointerOf(params))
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
				// This is a cheap SSE ping, not a webpack recompile: the bundled
				// `vendor/deco-blocks.json` is left alone. Saves from the site editor (`deco serve`)
				// land in `.deco/blocks` too, so they reload the same way.
				notifyBrowser();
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
	// The release: the content module `deco content` generates (`.deco/blocks.gen.ts`), which
	// build-runtime.ts writes out as `vendor/deco-blocks.json` (block name -> saved JSON) and
	// `vendor/deco-content.json` (revision, alias table). Real files, regenerated on
	// dev/build/prepub; these static requires bundle them into the server build, resolving in
	// both the source tree and FastStore's copy.
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const blocks = require('./vendor/deco-blocks.json') as Record<string, unknown>;
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const content = require('./vendor/deco-content.json') as { revision: string; aliases?: Record<string, string> };
	const handler = createDecoCmsHandler({ revision: content.revision, blocks, aliases: content.aliases }, runtime);
	globalState[HANDLER_KEY] = handler;

	patchClientCP(handler);
	// Teach Next's Pages Router to honour `?__draft=` (bypass the SSG cache and
	// hand the request to the client patch above). Best-effort — a failure just
	// leaves fast preview off, never breaks published rendering.
	patchNextPreviewForDraft(handler.cms, runtime.parseDraftPointer);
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
