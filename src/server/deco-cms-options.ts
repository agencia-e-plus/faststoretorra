/**
 * The options the store's `createCMS` call passes (src/server/deco-cms.ts), and the host rules the
 * draft proxy applies (src/server/deco-draft-proxy.ts). `createCMS` keeps one instance per site and
 * process, so the release index and every block body are held once, whoever reads them (pages, the
 * redirect matcher, the draft proxy).
 *
 * The VTEX runtime doesn't load `vtex.env`, so what the store needs everywhere is a constant here;
 * the environment only overrides it.
 */

/**
 * The Studio site this storefront's content is published to. Its releases are served from the
 * delivery CDN (`https://delivery.decocms.com/sites/<site>/`) and read at runtime: `latest.json`
 * (conditional, re-checked in the background every minute) and each block body by hash, only when
 * a request reads it. Nothing from `.deco/blocks` is bundled: `.deco/blocks` is what gets published
 * to Studio, and what `deco check` validates while `DECO_SITE` is unset. `DECO_SITE` (the variable
 * the `deco` CLI reads too) overrides the name.
 */
export const DECO_CMS_SITE = process.env.DECO_SITE?.trim() || 'faststoretorra';

/**
 * Hosts drafts may be previewed on besides the release's own `previewHosts` (Studio writes those
 * into `latest.json`), in the SDK's host pattern format: every VTEX-hosted name (`*.` matches any
 * depth: `torrafaststore.vtex.app`, the WebOps deploy previews
 * `<deploy>--torrafaststore.preview.vtex.app`), the FastStore host v7 previewed on, and the dev
 * server.
 */
export const PREVIEW_HOSTS: readonly string[] = ['*.vtex.app', 'faststore.lojastorra.com.br', 'localhost', '127.0.0.1'];

/**
 * `DECO_ALLOWED_PREVIEW_HOSTS`, as v7 read it (comma-separated): `none` turns previews off
 * everywhere (no draft, and no uncached `*.vtex.app` renders: every request reads the ISR cache);
 * other names are previewed on too, next to `PREVIEW_HOSTS`.
 */
const ALLOWED_PREVIEW_HOSTS_ENV = (process.env.DECO_ALLOWED_PREVIEW_HOSTS ?? '')
	.split(',')
	.map((host) => host.trim().toLowerCase())
	.filter(Boolean);

/**
 * The env's extra names, plain host names only (`[:port]` allowed), as v7 compared them: a URL, a
 * path or a pattern (`*`, `*.x`) would either fail `createCMS` (every page with it) or open drafts
 * to more hosts than named, so it is left out, with a warning.
 */
const EXTRA_PREVIEW_HOSTS = ALLOWED_PREVIEW_HOSTS_ENV.filter((host) => {
	if (host === 'none') return false;
	const plain = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*(:\d{1,5})?$/.test(host);
	if (!plain) console.warn(`[deco-cms] DECO_ALLOWED_PREVIEW_HOSTS: "${host}" is not a host name; ignored`);
	return plain;
});

/** The kill switch: `DECO_ALLOWED_PREVIEW_HOSTS=none`. */
export const PREVIEWS_DISABLED = ALLOWED_PREVIEW_HOSTS_ENV.includes('none');

/**
 * Hosts that never render a draft, whatever the release says (a `latest.json` read as a 404 opens
 * previews to every host): a draft on the production host could land in a shared cache or a search
 * index. Checked against the request URL, its `Host` and its `X-Forwarded-Host`: www reaches the
 * app as `Host: torrafaststore.vtex.app` with `X-Forwarded-Host: www.lojastorra.com.br`.
 */
export const DRAFT_REFUSED_HOSTS: ReadonlySet<string> = new Set(['www.lojastorra.com.br', 'lojastorra.com.br']);

/**
 * Requests routed only by names under this suffix render in Next's Draft Mode, draft or not: no
 * ISR cache read or written, so an editor or QA on `torrafaststore.vtex.app` or a WebOps preview
 * sees the release as it is now, not as the last regeneration left it.
 */
export const UNCACHED_HOST_SUFFIX = '.vtex.app';

/** What the own-site check needs from the SDK (src/server/deco-runtime.ts). */
type PointerParser = { parseDraftPointer(raw: string): unknown; isRevisionId(raw: string): boolean };

/**
 * Whether a draft pointer names a draft of this store's Studio site: its path is under
 * `/sites/<site>/drafts/` (Studio's hosted drafts, `<draft host>/sites/<site>/drafts/<slug>/index.json@<version>`),
 * or it is a release revision id (the SDK reads those from this site's own `revisions/` folder).
 * The SDK checks the pointer's host against the draft hosts only, so another site's draft would
 * otherwise render here. The path is checked as the CDN will resolve it: decoded once, and refused
 * outright if any segment could climb out of the folder (`.`, `..`, still-encoded dots or slashes,
 * backslashes), so `/sites/<site>/drafts/../../<other site>/…` never passes.
 */
export function isOwnDraftPointer(pointer: string, sdk: PointerParser): boolean {
	if (sdk.isRevisionId(pointer)) return true;
	const parsed = sdk.parseDraftPointer(pointer) as { path?: unknown } | null;
	if (!parsed || typeof parsed.path !== 'string') return false;
	const pathname = parsed.path.split(/[?#]/, 1)[0];
	let decoded: string;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		return false;
	}
	if (/[\\\0]|%(2e|2f|5c|25)/i.test(decoded)) return false;
	const segments = decoded.split('/');
	if (segments.some((segment) => segment === '.' || segment === '..')) return false;
	const prefix = `/sites/${DECO_CMS_SITE}/drafts/`;
	return decoded.startsWith(prefix) && decoded.length > prefix.length;
}

type DraftRequest = { url: string; headers: { get(name: string): string | null } };

/**
 * What the draft proxy (src/server/deco-draft-proxy.ts) asks the CMS, with this store's policy on
 * top: only a draft of this Studio site renders, and nothing previews while the process holds no
 * release index (the SDK would then answer from a `latest.json` it couldn't read). `releaseReady`
 * is the release gate (src/server/deco-cms.ts `releaseHeld`): no fetch while it backs off.
 */
export function createDraftDecider(
	cms: {
		draftPointer(request: DraftRequest): Promise<string | null>;
		draftCookie(request: DraftRequest): Promise<string | null>;
	},
	sdk: PointerParser,
	releaseReady: () => Promise<boolean>,
) {
	const ownDraft = async (request: DraftRequest): Promise<string | null> => {
		const pointer = await cms.draftPointer(request);
		return pointer && isOwnDraftPointer(pointer, sdk) ? pointer : null;
	};
	return {
		draftPointer: ownDraft,
		// Starting a preview needs a draft of this site; ending one (`?__draft=off`) doesn't.
		draftCookie: async (request: DraftRequest): Promise<string | null> =>
			(await cms.draftPointer(request)) === null || (await ownDraft(request)) !== null
				? cms.draftCookie(request)
				: null,
		releaseReady: (): Promise<boolean> => releaseReady().catch(() => false),
	};
}

/**
 * `preview.draftHosts` from `DECO_PREVIEW_API_DOMAINS` (comma-separated), as v7 read it. Unset or
 * empty keeps the SDK's defaults (`.decocms.com` and the loopback hosts).
 */
function draftHostsFromEnv(): { draftHosts?: string[] } {
	const hosts = (process.env.DECO_PREVIEW_API_DOMAINS ?? '')
		.split(',')
		.map((host) => host.trim().toLowerCase())
		.filter(Boolean);
	return hosts.length > 0 ? { draftHosts: hosts } : {};
}

/**
 * The Studio site token (a server-only secret): with it, `createCMS` sends block runs and CMS
 * errors to the hosted Deco CMS collector. v7 sent no Deco telemetry from this store, so without
 * it nothing is sent. Releases and drafts never use it.
 */
const DECO_TELEMETRY_TOKEN = process.env.DECO_TELEMETRY_TOKEN || undefined;

/** The options with the env's extra preview hosts left out (src/server/deco-cms.ts falls back to them). */
export const DECO_CMS_BASE_OPTIONS = {
	site: DECO_CMS_SITE,
	...(DECO_TELEMETRY_TOKEN !== undefined ? { token: DECO_TELEMETRY_TOKEN } : { telemetry: false as const }),
	preview: { hosts: [...PREVIEW_HOSTS], ...draftHostsFromEnv() },
};

export const DECO_CMS_OPTIONS = {
	...DECO_CMS_BASE_OPTIONS,
	preview: {
		...DECO_CMS_BASE_OPTIONS.preview,
		hosts: Array.from(new Set([...PREVIEW_HOSTS, ...EXTRA_PREVIEW_HOSTS])),
	},
};
