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

type DecoRuntime = {
	registerSections(sections: Record<string, () => Promise<{ default: () => null }>>): void;
	resolveDecoPage(targetPath: string): Promise<DecoPageResult | null>;
	setBlocks(blocks: Record<string, unknown>): void;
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
// the editor wants on every page. We render them by resolving them through the
// runtime as a synthetic page (so loaders/layout/multivariate resolve exactly
// like real page sections) and prepending the result to every served page. The
// synthetic path lives under SYNTHETIC_PATH_PREFIX so it can never match a real
// request, and its `pages-` key is excluded from the CMS page index below.
const SITE_APP_RESOLVE_TYPE = 'site/apps/site.ts';
const SITE_BLOCK_ID = 'site';
const GLOBAL_SECTIONS_PAGE_KEY = 'pages-__faststore-global-sections';
const GLOBAL_SECTIONS_PATH = `${SYNTHETIC_PATH_PREFIX}__global-sections`;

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

// Mirrors the resolved shape of the `SearchResult` cluster section used by the CMS cluster
// PLPs (props copied from a real page, e.g. `/basicos`). Kept in sync by hand — it's a small,
// stable prop set; the section's own schema supplies defaults for anything omitted here.
function clusterLandingSections(clusterId: string): FastStoreSection[] {
	const data = {
		skipLazyLoadingSection: true,
		filterSetup: [] as unknown[],
		floatingControls: true,
		renderModalBuy: true,
		renderModalSimilars: true,
		searchProps: { type: 'cluster', clusterId, first: 36, sort: 'release_desc' },
		sectionProps: {
			desktop: { marginTop: '0px', marginBottom: '0px' },
			mobile: { marginTop: '0px', marginBottom: '0px' },
		},
	};
	return [{ $componentKey: 'SearchResult', data, name: 'SearchResult' }];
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

type DecoMetaFile = {
	schema?: {
		definitions?: Record<string, { properties?: Record<string, { default?: unknown } | undefined> } | undefined>;
	};
};

/**
 * Sections whose schema declares `skipLazyLoadingSection.default === true`.
 * Used when the Deco block omits the prop (common after import / legacy content)
 * so RenderSections still SSR instead of wrapping in ViewportObserver.
 * Explicit `false` in content always wins.
 *
 * Read from the generated `.deco/meta.gen.json` — the same schema Deco infers
 * from each `src/sections/*.tsx` `Props`. Definition keys are `base64(<source
 * path>)@Props`, so the section name is decoded from the key.
 */
function loadSkipLazyDefaults(): ReadonlySet<string> {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const fs = require('node:fs') as typeof import('node:fs');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const path = require('node:path') as typeof import('node:path');
	const cwd = process.cwd();
	const roots = [cwd.split(`${path.sep}.faststore`)[0]];
	let dir = cwd;
	for (let depth = 0; depth < 8; depth++) {
		roots.push(dir);
		const parent = path.dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	for (const root of roots) {
		if (root.includes(`${path.sep}.faststore${path.sep}`)) continue;
		const candidate = path.join(root, '.deco', 'meta.gen.json');
		try {
			if (!fs.statSync(candidate).isFile()) continue;
			const meta = JSON.parse(fs.readFileSync(candidate, 'utf8')) as DecoMetaFile;
			const definitions = meta.schema?.definitions ?? {};
			const defaults = new Set<string>();
			for (const [key, definition] of Object.entries(definitions)) {
				if (!key.endsWith('@Props')) continue;
				if (definition?.properties?.skipLazyLoadingSection?.default !== true) continue;
				let source: string;
				try {
					source = Buffer.from(key.slice(0, -'@Props'.length), 'base64').toString('utf8');
				} catch {
					continue;
				}
				const name = /(?:^|\/)([^/]+)\.tsx?$/.exec(source)?.[1];
				if (name) defaults.add(name);
			}
			return defaults;
		} catch {
			// try next root
		}
	}
	console.warn('[deco-cms] could not load .deco/meta.gen.json; skipLazy schema defaults disabled');
	return new Set();
}

const SKIP_LAZY_BY_SCHEMA_DEFAULT = loadSkipLazyDefaults();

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

type BlocksIndex = {
	byId: Map<string, IndexedPage>;
	cache: Map<string, Promise<ResolvedDoc>>;
	pages: IndexedPage[];
};

export type DecoCmsHandler = {
	getEntryById(entryId: string): Promise<PageContent | null>;
	getEntryBySlug(contentType: string, slug: string): Promise<PageContent | null>;
	listEntries(contentType: string, accountName: string, storeId: string): Promise<EntriesList>;
	// Swap the decofile in place without restarting the process. Used by the
	// dev-only `.deco/blocks` watcher so edits are served immediately.
	reload(blocks: Record<string, unknown>): void;
};

export function createDecoCmsHandler(initialBlocks: Record<string, unknown>, runtime: DecoRuntime): DecoCmsHandler {
	// `index` is reassigned on every reload; the read paths below capture it fresh
	// so a swap takes effect on the next call. `globalSections` is memoised per
	// reload (null while the site block carries none) and prepended to every page.
	let index: BlocksIndex;
	let globalSectionsPath: string | null = null;
	let globalSectionsCache: Promise<FastStoreSection[]> | null = null;

	const applyBlocks = (blocks: Record<string, unknown>): void => {
		// Pull `globalSections` off the site app block and expose them to the
		// runtime as a synthetic page so they resolve like any other page tree.
		// The block is located by its `__resolveType` (robust against the CMS
		// naming the file something other than `site.json`), falling back to the
		// conventional `site` key.
		const siteEntry = Object.values(blocks).find(
			(value) => isRecord(value) && value.__resolveType === SITE_APP_RESOLVE_TYPE,
		);
		const siteBlock = isRecord(siteEntry)
			? (siteEntry as Record<string, unknown>)
			: isRecord(blocks[SITE_BLOCK_ID])
				? (blocks[SITE_BLOCK_ID] as Record<string, unknown>)
				: undefined;
		const rawGlobalSections = Array.isArray(siteBlock?.globalSections) ? siteBlock!.globalSections : [];
		const hasGlobalSections = rawGlobalSections.length > 0;
		const runtimeBlocks = hasGlobalSections
			? {
					...blocks,
					[GLOBAL_SECTIONS_PAGE_KEY]: {
						name: 'Global Sections',
						path: GLOBAL_SECTIONS_PATH,
						sections: rawGlobalSections,
					},
				}
			: blocks;

		runtime.setBlocks(runtimeBlocks);
		const sectionKeys = collectSectionKeys(runtimeBlocks);
		runtime.registerSections(
			Object.fromEntries(Array.from(sectionKeys).map((key) => [key, async () => ({ default: () => null })])),
		);

		const pages: IndexedPage[] = Object.entries(blocks)
			// The synthetic global-sections page is a runtime-only block — never a CMS entry.
			.filter(([key, value]) => key.startsWith('pages-') && key !== GLOBAL_SECTIONS_PAGE_KEY && isRecord(value))
			.map(([key, value]) => ({ key, block: value as PageBlock }))
			.filter(({ block }) => contentTypeFor(block) !== null && typeof block.path === 'string')
			.map(({ key, block }) => ({
				block,
				docId: docIdFor(key, block),
				key,
				slug: slugFor(block),
				type: contentTypeFor(block)!,
			}));
		// A fresh cache drops every memoised resolution so edited blocks are
		// re-resolved against the just-swapped decofile.
		index = { byId: new Map(pages.map((page) => [page.docId, page])), cache: new Map(), pages };
		globalSectionsPath = hasGlobalSections ? GLOBAL_SECTIONS_PATH : null;
		globalSectionsCache = null;
	};

	applyBlocks(initialBlocks);

	// Resolve the site block's global sections once per reload; every page prepends them.
	const resolveGlobalSections = (): Promise<FastStoreSection[]> => {
		if (!globalSectionsPath) return Promise.resolve([]);
		if (globalSectionsCache) return globalSectionsCache;
		const resolving = (async () => {
			const result = await runtime.resolveDecoPage(globalSectionsPath!);
			return result ? toFastStoreSections(result.resolvedSections) : [];
		})();
		globalSectionsCache = resolving;
		return resolving;
	};

	const resolveDoc = (page: IndexedPage): Promise<ResolvedDoc> => {
		const cached = index.cache.get(page.key);
		if (cached) return cached;

		const resolving = (async () => {
			const { block, docId, key, slug, type } = page;
			const [result, globalSections] = await Promise.all([
				runtime.resolveDecoPage(block.path!),
				resolveGlobalSections(),
			]);
			if (!result || result.blockKey !== key) {
				throw new Error(
					`Deco page resolution mismatch for ${JSON.stringify(key)} at ${JSON.stringify(block.path)}: ${JSON.stringify(result?.blockKey ?? null)}`,
				);
			}

			state.resolvedDocuments++;
			// Global sections render on top of every page.
			const sections = [...globalSections, ...toFastStoreSections(result.resolvedSections)];

			return {
				id: docId,
				name: block.name ?? key,
				sections,
				settings: settingsFor(block),
				slug,
				sourceOrder: block.__cms?.sourceOrder ?? Number.MAX_SAFE_INTEGER,
				type,
			};
		})();
		index.cache.set(page.key, resolving);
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

	const toPageContent = (doc: ResolvedDoc): PageContent => ({
		id: doc.id,
		name: doc.name,
		sections: doc.sections,
		settings: doc.settings,
		status: 'published',
		type: doc.type,
		versionId: null,
	});

	const listEntries = async (contentType: string, accountName: string, storeId: string): Promise<EntriesList> => {
		const docs = (await Promise.all(index.pages.filter((page) => page.type === contentType).map(resolveDoc))).sort(
			(left, right) => left.sourceOrder - right.sourceOrder,
		);
		const entries = docs.map((doc) => toEntry(doc, accountName, storeId));
		return { entries, hasNextPage: false, totalItems: entries.length };
	};

	const getEntryById = async (entryId: string): Promise<PageContent | null> => {
		const page = index.byId.get(entryId);
		return page ? toPageContent(await resolveDoc(page)) : null;
	};

	const getEntryBySlug = async (contentType: string, slug: string): Promise<PageContent | null> => {
		const normalized = slug.startsWith('/') ? slug : `/${slug}`;
		const page = index.pages.find((candidate) => candidate.type === contentType && candidate.slug === normalized);
		if (page) return toPageContent(await resolveDoc(page));

		// No CMS page at this slug. If it's a bare numeric path (a legacy VTEX product-cluster
		// URL), synthesize a cluster PLP so it renders instead of 404ing. Only landing-page
		// lookups synthesize; `plp`/`pdp`/collection resolution is untouched. Global sections
		// are prepended just like `resolveDoc` does for real pages (header/footer come from the
		// core's own global-sections injection).
		const cluster = contentType === 'landingPage' ? CLUSTER_SLUG_RE.exec(normalized) : null;
		if (cluster) {
			const clusterId = cluster[1];
			const globalSections = await resolveGlobalSections();
			return {
				id: `${CLUSTER_PAGE_ID_PREFIX}${clusterId}`,
				name: `Coleção ${clusterId}`,
				sections: [...globalSections, ...clusterLandingSections(clusterId)],
				settings: { seo: { slug: normalized } },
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

	const listEntries = async ({ accountName, contentType, storeId }: EntryPathParams): Promise<EntriesList> => {
		state.clientCalls++;
		return handler.listEntries(contentType, accountName, storeId);
	};

	const getEntry = async ({ entryId }: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = entryId ? await handler.getEntryById(entryId) : null;
		if (!page) throw notFound(`entry ${entryId}`);
		return page;
	};

	const getEntryBySlug = async ({ contentType, slug }: EntryPathParams): Promise<PageContent> => {
		state.clientCalls++;
		const page = slug ? await handler.getEntryBySlug(contentType, slug) : null;
		if (!page) throw notFound(`slug ${slug}`);
		return page;
	};

	// Branch previews aren't represented in a local decofile — serve the same published
	// content the plain Data Plane calls return (the `branchId` param is ignored).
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
