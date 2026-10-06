/**
 * Fast Preview: the site's content loader for `@decocms/blocks` (`createCMS({ content })`).
 *
 * `load()` is the release: the content this build bundled (the module `deco content`
 * generates). `load(pointer)` is a draft: the Deco Studio serves the draft decofile (the merged
 * `.deco/blocks/*.json` at the branch head) from its GitHub-backed decofile API
 * (`GET <origin>/api/<org>/decofile/<virtualMcpId>/<branch>?token=…`), and this loader pulls it
 * as a complete snapshot. The same `?__draft=` contract the Deco runtime honours (see
 * deco-cx/deco `engine/decofile/draft.ts`).
 *
 * Which requests may preview at all is the CMS's call, not this module's: `cms.draftPointer`
 * reads `?__draft=` or the draft cookie and allows it only on the hosts the `CMS` block's
 * `preview.hosts` lists, within the cap in src/server/deco-cms-adapter.ts. What this module
 * still owns is the content source: the pointer is request input, so it only ever fetches from
 * the deco-operated domains below (`DECO_PREVIEW_API_DOMAINS` overrides them), never an
 * arbitrary URL. The signed grant in the pointer's query is what the Studio checks.
 */

/** The snapshot shape `createCMS` takes (`Snapshot` in `@decocms/blocks`). */
export type ContentSnapshot = {
	revision: string;
	blocks: Record<string, unknown>;
	aliases?: Record<string, string>;
};

/** The parts of a draft pointer, `<host[:port]><path[?query]>@<version>`. */
export type ParsedDraftPointer = { host: string; path: string; version: string };

/**
 * Domains the draft content API may live under: deco-operated, so shipping them as defaults
 * adds no SSRF surface. `DECO_PREVIEW_API_DOMAINS` overrides the whole list when set.
 *
 * Two entry shapes: a dot-prefixed entry is a suffix match with a guaranteed label boundary
 * (`evil-decocms.com` cannot pass `.decocms.com`); a bare entry is an exact-host match (needed
 * for `localhost` and dev origins).
 */
export const DEFAULT_PREVIEW_API_DOMAINS = [
	'local.studio.decocms.com', // native/web dev origin (http, explicit port)
	'.decocms.com', // hosted Studio (decofile API) + preview daemons
];

/**
 * Loopback draft sources (a Studio running on the developer's machine). Defaults only outside
 * production: a production server must never let request input (the pointer) make it fetch its
 * own local ports. `DECO_PREVIEW_API_DOMAINS` can still list them explicitly.
 */
export const DEV_PREVIEW_API_DOMAINS = ['localhost', '127.0.0.1', '.localhost'];

type EnvLike = Record<string, string | undefined>;

function readApiDomains(env: EnvLike): string[] {
	const configured = (env.DECO_PREVIEW_API_DOMAINS ?? '')
		.split(',')
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean);
	if (configured.length > 0) return configured;
	return env.NODE_ENV === 'production'
		? DEFAULT_PREVIEW_API_DOMAINS
		: [...DEFAULT_PREVIEW_API_DOMAINS, ...DEV_PREVIEW_API_DOMAINS];
}

/**
 * Validate the pointer's authority against the configured domains and derive the fetch
 * origin, or null if no domain admits it.
 *
 * The pointer proposes, configuration disposes: only the hostname-suffix match decides, so a
 * caller can steer WHICH label under your domains, never which domains. Scheme is derived —
 * http for localhost-ish domains, https otherwise — and an explicit port is allowed only there.
 */
export function previewApiOriginForHost(authority: string, env: EnvLike = process.env): string | null {
	const [host, port] = authority.toLowerCase().split(':');
	if (!host) return null;
	const domain = readApiDomains(env).find((d) =>
		d.startsWith('.') ? host.length > d.length && host.endsWith(d) : host === d,
	);
	if (!domain) return null;
	const local =
		domain === 'localhost' ||
		domain === '127.0.0.1' ||
		domain.endsWith('.localhost') ||
		domain === 'local.studio.decocms.com';
	if (port !== undefined && !local) return null;
	const insecure = domain === 'localhost' || domain === '127.0.0.1' || domain.endsWith('.localhost');
	return `${insecure ? 'http' : 'https'}://${host}${port === undefined ? '' : `:${port}`}`;
}

export interface ContentLoaderOptions {
	/** `parseDraftPointer` from `@decocms/blocks`. */
	parseDraftPointer: (raw: string) => ParsedDraftPointer | null;
	env?: EnvLike;
	/** Defaults to global `fetch`. Injected in tests. */
	fetchImpl?: typeof fetch;
}

/** Drafts kept by revision for the adapter's page index (the CMS keeps three loaded drafts). */
const MAX_DRAFT_SNAPSHOTS = 8;

/**
 * The site's `Loader`: the release it was created with (swappable for the dev watcher) and
 * drafts pulled from the Studio decofile API. `snapshot(revision)` hands the adapter the raw
 * content behind a client's revision, which it indexes pages from (a `client.list` result
 * carries no saved-block names).
 */
export function createContentLoader(initial: ContentSnapshot, options: ContentLoaderOptions) {
	let release = initial;
	const drafts = new Map<string, ContentSnapshot>();

	const loadDraft = async (pointer: string): Promise<ContentSnapshot> => {
		const env = options.env ?? process.env;
		const parsed = options.parseDraftPointer(pointer);
		if (!parsed) throw new Error(`invalid draft pointer`);
		const origin = previewApiOriginForHost(parsed.host, env);
		if (!origin) throw new Error(`draft pointer host ${parsed.host} is not a preview API domain`);
		// The pointer's version rides along as `v=`, making the fetch URL fully content-addressed
		// (path + token + version).
		const url = new URL(parsed.path, origin);
		url.searchParams.append('v', parsed.version);
		const res = await (options.fetchImpl ?? fetch)(url.toString(), { cache: 'no-store' });
		if (!res.ok) throw new Error(`draft decofile answered ${res.status}`);
		const blocks = (await res.json()) as Record<string, unknown>;
		if (blocks === null || typeof blocks !== 'object' || Array.isArray(blocks)) {
			throw new Error('draft decofile is not a block map');
		}
		// A complete snapshot of the branch head. It keeps the release's alias table: the Studio
		// serves saved JSON only, and the legacy type names it stores alias the same built-ins.
		const snapshot: ContentSnapshot = {
			revision: `draft:${parsed.host}${parsed.path}@${parsed.version}`,
			blocks,
			aliases: release.aliases,
		};
		drafts.set(snapshot.revision, snapshot);
		while (drafts.size > MAX_DRAFT_SNAPSHOTS) drafts.delete(drafts.keys().next().value as string);
		return snapshot;
	};

	return {
		async load(pointer?: string | null): Promise<ContentSnapshot> {
			return pointer ? loadDraft(pointer) : release;
		},
		/** The raw content behind a revision this loader returned, if it still holds it. */
		snapshot(revision: string): ContentSnapshot | undefined {
			return revision === release.revision ? release : drafts.get(revision);
		},
		/** Swap the release in place (dev watcher); the next client reads it. */
		setRelease(next: ContentSnapshot): void {
			release = next;
		},
	};
}

export type ContentLoader = ReturnType<typeof createContentLoader>;
