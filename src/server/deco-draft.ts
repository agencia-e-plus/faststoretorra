/**
 * Fast Preview — pull-based draft decofile (Node port).
 *
 * The Deco Studio serves the draft decofile (the merged `.deco/blocks/*.json`
 * at the branch head) from its GitHub-backed decofile API
 * (`GET <origin>/api/<org>/decofile/<virtualMcpId>/<branch>?token=…`). A
 * production site pulls it and renders its own real pages against it, as a
 * request-scoped SNAPSHOT of the release. Same `?__draft=` contract the Deco
 * runtime honours (see deco-cx/deco `engine/decofile/draft.ts`), ported to run
 * under Node/FastStore instead of Deno.
 *
 * This module is the framework-agnostic half: token parsing, origin
 * validation, fetching, and version caching. Wiring a resolved draft into a
 * FastStore request is done by the adapter (src/server/deco-cms-adapter.ts):
 * the route-module patch reads `?__draft=` off the request and the CMS
 * client patch resolves the pulled draft.
 *
 * Host-scoped: only requests whose host is in the built-in allowlist
 * (`BUILT_IN_ALLOWED_PREVIEW_HOSTS`), added via `DECO_ALLOWED_PREVIEW_HOSTS`, or
 * derived from `DECO_SITE_NAME` may render a draft — everything else ignores a
 * `?__draft=` entirely, and `DECO_ALLOWED_PREVIEW_HOSTS=none` disables preview
 * everywhere. Host-scoping (rather than a boolean) exists because one deployment
 * commonly serves several domains; the SIGNED `?__draft=` grant is the real
 * capability, host-scoping only bounds blast radius.
 */

/**
 * A parsed `?__draft=` token: `<host[:port]><path[?query]>@<version>`.
 *
 * The token carries the AUTHORITY + PATH of the draft content API, never a
 * scheme — a full URL would be an SSRF vector, and the scheme is derived from
 * the matched domain instead. The path is REQUIRED and typically addresses the
 * Studio decofile API (`/api/<org>/decofile/<virtualMcpId>/<branch>?token=…`);
 * its query carries the signed draft grant.
 */
export interface DraftPointer {
	/** Content-API authority, e.g. `studio.decocms.com` or `localhost:4000`. */
	host: string;
	/** Path (+ query) on that authority serving the decofile JSON. */
	path: string;
	/** Opaque content version (the branch head sha / server ETag). Immutable → safe cache key. */
	version: string;
}

/** Lowercase DNS hostname. A single label is allowed — exact-host domain
 * entries (`localhost`, `local.studio.decocms.com`) can admit it. */
const HOST_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;
const PORT_RE = /^[0-9]{1,5}$/;
const VERSION_RE = /^[A-Za-z0-9._-]{1,64}$/;
/** Rooted path with an optional query; conservative charset, no `@`/`#`/space. */
const PATH_RE = /^\/[A-Za-z0-9/_.%~=&?-]*$/;

/**
 * Parse `<host[:port]><path>@<version>`. Null on anything unexpected — callers
 * fall back to published content. Splits on the LAST `@` (neither the path
 * charset nor a signed token may contain one, so a stray `@` fails validation
 * rather than being half-read).
 */
export function parseDraftPointer(raw: string | null | undefined): DraftPointer | null {
	if (!raw) return null;
	const at = raw.lastIndexOf('@');
	if (at <= 0 || at === raw.length - 1) return null;
	const authorityAndPath = raw.slice(0, at);
	const version = raw.slice(at + 1);
	if (!VERSION_RE.test(version)) return null;

	const slash = authorityAndPath.indexOf('/');
	if (slash === -1) return null;
	const authority = authorityAndPath.slice(0, slash).toLowerCase();
	const path = authorityAndPath.slice(slash);
	if (!PATH_RE.test(path)) return null;

	const [host, port, extra] = authority.split(':');
	if (extra !== undefined) return null;
	if (!host || !HOST_RE.test(host)) return null;
	if (port !== undefined && !PORT_RE.test(port)) return null;

	return {
		host: port === undefined ? host : `${host}:${port}`,
		path,
		version,
	};
}

/**
 * Domains the draft content API may live under — deco-operated, so shipping
 * them as defaults adds no SSRF surface. `DECO_PREVIEW_API_DOMAINS` overrides
 * the whole list when set.
 *
 * Two entry shapes: a dot-prefixed entry is a suffix match with a guaranteed
 * label boundary (`evil-decocms.com` cannot pass `.decocms.com`); a bare entry
 * is an exact-host match (needed for `localhost` and dev origins).
 */
export const DEFAULT_PREVIEW_API_DOMAINS = [
	'local.studio.decocms.com', // native/web dev origin (http, explicit port)
	'localhost',
	'127.0.0.1',
	'.localhost',
	'.decocms.com', // hosted Studio (decofile API) + preview daemons
];

type EnvLike = Record<string, string | undefined>;

function readApiDomains(env: EnvLike): string[] {
	const configured = (env.DECO_PREVIEW_API_DOMAINS ?? '')
		.split(',')
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean);
	return configured.length > 0 ? configured : DEFAULT_PREVIEW_API_DOMAINS;
}

/**
 * Validate the token's authority against the configured domains and derive the
 * fetch origin, or null if no domain admits it.
 *
 * The token proposes, configuration disposes: only the hostname-suffix match
 * decides, so a caller can steer WHICH label under your domains, never which
 * domains. Scheme is derived — http for localhost-ish domains, https otherwise
 * — and an explicit port is allowed only there.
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

/**
 * Hosts declared by the site itself, installed once at setup time. MUST be fed
 * from trusted setup-time config, never from the request-time (possibly
 * drafted) release: an allowlist readable through the draft could be rewritten
 * by the very draft it gates.
 */
const G = globalThis as { __decoDraftHosts?: string[]; __decoSite?: string };

/** Install site-declared preview hosts (e.g. from the `site` block). */
export function setDraftPreviewHosts(hosts: readonly unknown[]): void {
	G.__decoDraftHosts = hosts
		.filter((h): h is string => typeof h === 'string')
		.map((h) => h.trim().toLowerCase())
		.filter(Boolean);
}

/** Register the resolved site name; `<site>.deco.site` + per-deploy CDN are derived from it. */
export function setDecoSiteHost(site: string | null | undefined): void {
	const s = (site ?? '').trim().toLowerCase();
	G.__decoSite = s || undefined;
}

/** Suffix of deco's per-deploy preview CDN (`envs-<site>--<hash>.decocdn.com`). */
const DEPLOY_PREVIEW_SUFFIX = '.decocdn.com';
/** A single DNS label — the per-deploy `<hash>`, which carries no dots. */
const DEPLOY_HASH_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

/**
 * Preview hosts baked into the build. `vtex.env` is only loaded by the local
 * FastStore CLI (`dev`/`start`) — the VTEX-hosted production runtime (Janus)
 * does NOT source it — so relying on `DECO_ALLOWED_PREVIEW_HOSTS` there would
 * leave preview off. Hardcoding the store's own domains here makes it work in
 * every environment; `DECO_ALLOWED_PREVIEW_HOSTS` still ADDS hosts on top, and
 * `DECO_ALLOWED_PREVIEW_HOSTS=none` still kills preview entirely.
 *
 * Safe to ship: the SIGNED `?__draft=` grant is the real capability;
 * host-scoping only bounds blast radius (these are the store's own domains).
 */
const BUILT_IN_ALLOWED_PREVIEW_HOSTS = ['torrafaststore.vtex.app', 'faststore.lojastorra.com.br'];

/** Suffix of this store's per-deploy WebOps previews (`<deploy>--torrafaststore.preview.vtex.app`). */
const WEBOPS_PREVIEW_SUFFIX = '--torrafaststore.preview.vtex.app';

function previewConfig(env: EnvLike): { hosts: string[]; deployPreviewPrefix: string | null } {
	const fromEnv = (env.DECO_ALLOWED_PREVIEW_HOSTS ?? '')
		.split(',')
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean);
	// Kill switch wins over everything, built-ins included.
	if (fromEnv.includes('none')) return { hosts: [], deployPreviewPrefix: null };
	const extra = fromEnv.length > 0 ? fromEnv : (G.__decoDraftHosts ?? []);
	const configured = Array.from(new Set([...BUILT_IN_ALLOWED_PREVIEW_HOSTS, ...extra]));
	const site = G.__decoSite ?? env.DECO_SITE_NAME?.trim().toLowerCase();
	if (!site) return { hosts: configured, deployPreviewPrefix: null };
	const decoSite = `${site}.deco.site`;
	return {
		hosts: configured.includes(decoSite) ? configured : [...configured, decoSite],
		deployPreviewPrefix: `envs-${site}--`,
	};
}

function matchesDeployPreview(host: string, prefix: string, suffix: string): boolean {
	if (!host.startsWith(prefix) || !host.endsWith(suffix)) return false;
	return DEPLOY_HASH_RE.test(host.slice(prefix.length, -suffix.length));
}

function readAllowedHosts(env: EnvLike): string[] {
	return previewConfig(env).hosts;
}

/** Whether `host` (as seen on the request) may render drafts. */
export function isDraftHostAllowed(host: string | null | undefined, env: EnvLike = process.env): boolean {
	if (!host) return false;
	const h = host.trim().toLowerCase();
	const cfg = previewConfig(env);
	// An empty list means the `none` kill switch, which also covers the deploy previews.
	if (cfg.hosts.length === 0) return false;
	return (
		cfg.hosts.includes(h) ||
		matchesDeployPreview(h, '', WEBOPS_PREVIEW_SUFFIX) ||
		(cfg.deployPreviewPrefix !== null && matchesDeployPreview(h, cfg.deployPreviewPrefix, DEPLOY_PREVIEW_SUFFIX))
	);
}

/** True when any host is allowed to preview. A cheap read to gate before touching the network. */
export function isDraftPreviewEnabled(env: EnvLike = process.env): boolean {
	const cfg = previewConfig(env);
	return cfg.hosts.length > 0 || cfg.deployPreviewPrefix !== null;
}

/**
 * Draft cache. Bounded on purpose: a decofile is routinely multi-megabyte, so
 * an unbounded map would grow with every save until the process died. Keyed by
 * the FULL source identity (`<host><path>@<version>`), not the version alone.
 */
const MAX_CACHED_DRAFTS = 3;
const byKey = new Map<string, Record<string, unknown>>();

function draftCacheKey(p: DraftPointer): string {
	return `${p.host}${p.path}@${p.version}`;
}

function cacheDraft(key: string, blocks: Record<string, unknown>): void {
	byKey.delete(key);
	byKey.set(key, blocks);
	while (byKey.size > MAX_CACHED_DRAFTS) {
		const oldest = byKey.keys().next().value;
		if (oldest === undefined) break;
		byKey.delete(oldest);
	}
}

/** Test seam — drops every cached draft. */
export function clearDraftCache(): void {
	byKey.clear();
}

export interface ResolveDraftOptions {
	/** Raw `<host[:port]><path>@<version>` token from the request. */
	pointer: string | null | undefined;
	env?: EnvLike;
	/** Defaults to global `fetch`. Injected in tests. */
	fetchImpl?: typeof fetch;
}

/**
 * Resolve a draft token to a decofile, or null to render published content.
 *
 * Null on every failure path — disabled, malformed token, disallowed origin,
 * unreachable, non-2xx — because a draft that cannot be resolved must degrade
 * to published rather than break the page.
 */
export async function resolveDraftDecofile(options: ResolveDraftOptions): Promise<Record<string, unknown> | null> {
	const env = options.env ?? process.env;
	if (readAllowedHosts(env).length === 0) return null;

	const parsed = parseDraftPointer(options.pointer);
	if (!parsed) return null;

	// Origin validation BEFORE the cache: a cached version must never be served
	// for a pointer whose authority the configuration would reject.
	const origin = previewApiOriginForHost(parsed.host, env);
	if (!origin) return null;

	const key = draftCacheKey(parsed);
	const cached = byKey.get(key);
	if (cached) return cached;

	const doFetch = options.fetchImpl ?? fetch;
	// The pointer's version rides along as `v=`, making the fetch URL fully
	// content-addressed (path + token + version).
	const url = new URL(parsed.path, origin);
	url.searchParams.append('v', parsed.version);
	let res: Response;
	try {
		res = await doFetch(url.toString(), { cache: 'no-store' });
	} catch {
		return null;
	}
	if (!res.ok) return null;

	let blocks: Record<string, unknown>;
	try {
		blocks = (await res.json()) as Record<string, unknown>;
	} catch {
		return null;
	}

	cacheDraft(key, blocks);
	return blocks;
}

// ---------------------------------------------------------------------------
// Request-level resolution
// ---------------------------------------------------------------------------

/**
 * Cookie the draft pointer travels in across navigation and secondary requests.
 * Set on entry when a `?__draft=` param arrives; read back on later requests
 * that omit the param (SPA/full navigation).
 */
export const DRAFT_COOKIE_NAME = '__deco_draft';
/** Query param that enters draft mode; `off` leaves it. */
export const DRAFT_QUERY_PARAM = '__draft';
/** `?__draft=off` — external contract asking for the PUBLISHED render. */
export const DRAFT_OFF = 'off';

/** Read one cookie value out of a raw `Cookie:` header. */
export function readCookieValue(cookieHeader: string | null | undefined, name: string): string | null {
	if (!cookieHeader) return null;
	for (const part of cookieHeader.split(';')) {
		const eq = part.indexOf('=');
		if (eq === -1) continue;
		if (part.slice(0, eq).trim() === name) {
			const raw = part.slice(eq + 1).trim();
			try {
				return decodeURIComponent(raw);
			} catch {
				return null;
			}
		}
	}
	return null;
}

export type DraftFromRequest =
	| { kind: 'off' }
	| { kind: 'none' }
	| { kind: 'pointer'; pointer: string; fromParam: boolean };

/**
 * The draft pointer a request is carrying: `?__draft=` wins, the cookie carries
 * navigation, `off` exits. `fromParam` distinguishes a fresh param (which
 * should refresh the persistence cookie) from cookie-only navigation.
 */
export function draftFromRequest(url: string, cookieHeader: string | null | undefined): DraftFromRequest {
	let param: string | null = null;
	try {
		param = new URL(url, 'http://localhost').searchParams.get(DRAFT_QUERY_PARAM);
	} catch {
		param = null;
	}
	if (param === DRAFT_OFF) return { kind: 'off' };
	if (param) return { kind: 'pointer', pointer: param, fromParam: true };
	const cookie = readCookieValue(cookieHeader, DRAFT_COOKIE_NAME);
	if (cookie) return { kind: 'pointer', pointer: cookie, fromParam: false };
	return { kind: 'none' };
}

/**
 * The hosts a request may be addressed to, most specific first. The CDN and the
 * platform router can each rewrite either header, so the gate accepts a match on
 * any of them; `x-forwarded-host` may be a comma-separated proxy chain whose first
 * entry is the client-facing host.
 */
export function draftHostsFromHeaders(headers: Record<string, string | string[] | undefined>): string[] {
	const pick = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);
	return [pick(headers['x-forwarded-host'])?.split(',')[0]?.trim(), pick(headers.host)?.trim()].filter(
		(h): h is string => Boolean(h),
	);
}

/**
 * Whether the client-facing host is a local dev one. The cookie attributes hang
 * on this rather than on `x-forwarded-proto`, because the VTEX proxy chain does
 * not report https to the app even when the browser is on https.
 */
export function isLocalDraftRequest(headers: Record<string, string | string[] | undefined>): boolean {
	const [host] = draftHostsFromHeaders(headers);
	if (!host) return false;
	const name = (host.startsWith('[') ? host.slice(0, host.indexOf(']') + 1) : host.split(':')[0]).toLowerCase();
	return name === 'localhost' || name === '127.0.0.1' || name === '[::1]' || name.endsWith('.localhost');
}

/**
 * Attributes for the persistence cookie. Studio renders the preview in a
 * cross-site iframe, where a `SameSite=Lax` cookie is never sent, so navigation
 * inside the frame would drop out of the draft. `SameSite=None` requires
 * `Secure`; `Partitioned` keeps it working where third-party cookies are blocked.
 * Plain http (local dev) is same-site and cannot use any of those.
 */
function draftCookieAttrs(secure: boolean): string[] {
	const attrs = ['Path=/', 'HttpOnly'];
	return secure ? [...attrs, 'SameSite=None', 'Secure', 'Partitioned'] : [...attrs, 'SameSite=Lax'];
}

/** Build a `Set-Cookie` header value persisting the pointer for navigation. */
export function draftCookie(pointer: string, secure: boolean): string {
	return `${DRAFT_COOKIE_NAME}=${encodeURIComponent(pointer)}; ${draftCookieAttrs(secure).join('; ')}`;
}

/** Build a `Set-Cookie` header value clearing the persistence cookie; attributes must match the one it replaces. */
export function clearedDraftCookie(secure: boolean): string {
	return `${DRAFT_COOKIE_NAME}=; ${draftCookieAttrs(secure).join('; ')}; Max-Age=0`;
}
