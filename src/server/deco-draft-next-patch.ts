/**
 * Draft preview: teaches Next's Pages Router to render a Deco CMS draft for `?__draft=`.
 *
 * FastStore's CMS pages are ISR (`getStaticProps` with `revalidate`), so a normal request never
 * runs page code and never sees the query string. The FastStore CLI forbids the store a
 * `middleware`/`proxy` and `/api/*` routes, so there is no proxy to turn Next's Draft Mode on from.
 *
 * The seam that IS reachable is the pages route module's `prepare()`: its `isDraftMode` tells the
 * pages handler to skip the ISR cache, and the renderer then reads Next's preview cookies from the
 * request. The wrapper below does what a proxy would, on the FORWARDED request only:
 *
 * - it drops any client-sent `__prerender_bypass` / `__next_preview_data` from the request's
 *   Cookie header (every request: Draft Mode is never the client's to turn on);
 * - for a request that renders in Draft Mode it appends `__prerender_bypass=<this build's preview
 *   mode id>`, plus, for a draft, a `__next_preview_data` signed with this build's keys carrying
 *   `{ releaseId: <pointer> }`, which `@faststore/core`'s content service forwards as `branchId` to
 *   the CMS client patch (src/server/deco-cms-adapter.ts), which reads that draft.
 *
 * Neither cookie is ever set on the response: the browser only carries the CMS's own draft cookie
 * (`__deco_draft`, from `cms.draftCookie`), and a Draft Mode response is `private, no-cache,
 * no-store` (Next's headers); a drafted one is also `noindex`. Published pages stay ISR.
 *
 * What renders in Draft Mode:
 * - a draft: `cms.draftPointer(request)` (`?__draft=` or the draft cookie) on a host the release's
 *   `previewHosts` or `createCMS({ preview: { hosts } })` allow. Asked only when the request
 *   carries one of the two, never on a production host (`DRAFT_REFUSED_HOSTS`) and never while the
 *   process holds no release index (the SDK then answers from a `latest.json` it couldn't read,
 *   which opens previews to every host). The SDK sees the request on its raw `Host`, the name the
 *   edge routed it by: `X-Forwarded-Host` is an ordinary client header on a directly reachable
 *   host, so it may only refuse a draft, never allow one.
 * - the response that starts or ends a preview (a `Set-Cookie` for `__deco_draft`), so it never
 *   lands in a shared cache;
 * - every request routed only by `*.vtex.app` names (`UNCACHED_HOST_SUFFIX`): `torrafaststore.vtex.app`
 *   and the WebOps previews render the release as it is now. www arrives with
 *   `X-Forwarded-Host: www.lojastorra.com.br` and keeps the cache.
 * A draft that cannot be set up renders the release.
 *
 * Pages run from a precompiled runtime (`next/dist/compiled/next-server/pages.runtime.*.js`), which
 * is what `module.compiled` loads, so wrapping its class reaches the same instance the routes use.
 * `scripts/deco/deco-draft-next.test.ts` runs this against a real `next build` + `next start`, so a
 * Next upgrade that moves the seam fails there instead of silently serving published content.
 */
import { DRAFT_REFUSED_HOSTS, UNCACHED_HOST_SUFFIX } from './deco-cms-options';

// Resolve the REAL Node require even when this module is webpack-bundled into the Next server
// build (`__non_webpack_require__` is injected by webpack). Next externalises its compiled
// runtime, so this loads the same instance the page's route module uses.
declare const __non_webpack_require__: NodeRequire | undefined;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeRequire: NodeRequire = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;

const PATCH_KEY = Symbol.for('faststore.decoCms.nextPreviewPatch');

const PAGES_ROUTE_MODULE = 'next/dist/server/route-modules/pages/module.compiled';
const JSON_WEB_TOKEN = 'next/dist/compiled/jsonwebtoken';
const CRYPTO_UTILS = 'next/dist/server/crypto-utils';

const COOKIE_NAME_PRERENDER_BYPASS = '__prerender_bypass';
const COOKIE_NAME_PRERENDER_DATA = '__next_preview_data';
/** The draft names of the Deco CMS contract (`@decocms/blocks` reads the same ones). */
const DRAFT_PARAM = '__draft';
const DRAFT_COOKIE = '__deco_draft';

type NodeHeaders = Record<string, string | string[] | undefined>;
type NodeReq = { url?: string; headers?: NodeHeaders; socket?: { encrypted?: boolean } };
type NodeRes = { getHeader(name: string): unknown; setHeader(name: string, value: unknown): void };
type PreviewProps = { previewModeId: string; previewModeSigningKey: string; previewModeEncryptionKey: string };
type PrepareResult = {
	isDraftMode?: boolean;
	isOnDemandRevalidate?: boolean;
	prerenderManifest: { preview: PreviewProps };
};
type Prepare = (
	this: unknown,
	req: NodeReq,
	res: NodeRes | undefined,
	options: unknown,
) => Promise<PrepareResult | undefined>;

/** The request as `@decocms/blocks` reads it: its URL on the raw `Host`, and its headers. */
export type DraftRequest = { url: string; headers: { get(name: string): string | null } };

/** What decides a request's draft: the CMS (src/server/deco-cms-adapter.ts wires it). */
export type DraftDecider = {
	/** The draft pointer the request may render, or null for the release. */
	draftPointer(request: DraftRequest): Promise<string | null>;
	/** The `Set-Cookie` that starts (a valid `?__draft=`) or ends (`?__draft=off`) a preview, if any. */
	draftCookie(request: DraftRequest): Promise<string | null>;
	/** Whether the process holds the release index (it never rejects). */
	releaseReady(): Promise<boolean>;
};

function header(headers: NodeHeaders, name: string): string | null {
	const value = headers[name];
	return (Array.isArray(value) ? value[0] : value) ?? null;
}

/** The hostname in a `Host`-style value, lowercased, or null if it is not one. */
function hostnameOf(value: string | null | undefined): string | null {
	const raw = value?.trim();
	if (!raw) return null;
	try {
		const parsed = new URL(`http://${raw}`);
		if (parsed.pathname !== '/' || parsed.username || parsed.search) return null;
		return parsed.hostname.toLowerCase();
	} catch {
		return null;
	}
}

/** The names a request was routed by: its `Host`, then each `X-Forwarded-Host` (null: one isn't a host). */
function routedNames(headers: NodeHeaders): string[] | null {
	const host = hostnameOf(header(headers, 'host'));
	if (!host) return null;
	const names = [host];
	for (const value of (header(headers, 'x-forwarded-host') ?? '').split(',')) {
		if (!value.trim()) continue;
		const name = hostnameOf(value);
		if (!name) return null;
		names.push(name);
	}
	return names;
}

/** The request on its raw `Host` (the URL `next start` builds names the pod's bind address). */
export function requestLike(req: NodeReq): DraftRequest {
	const headers = req.headers ?? {};
	const host = header(headers, 'host')?.trim() || 'localhost';
	const proto =
		header(headers, 'x-forwarded-proto')?.split(',')[0].trim() || (req.socket?.encrypted ? 'https' : 'http');
	return {
		url: `${proto}://${host}${req.url ?? '/'}`,
		headers: { get: (name: string) => header(headers, name.toLowerCase()) },
	};
}

/** Whether a draft must never be honoured: the request names a production host anywhere. */
export function refusesDraftsOn(req: NodeReq): boolean {
	const headers = req.headers ?? {};
	const names: string[] = [];
	const host = hostnameOf(header(headers, 'host'));
	if (host) names.push(host);
	for (const value of (header(headers, 'x-forwarded-host') ?? '').split(',')) {
		const name = hostnameOf(value);
		if (name) names.push(name);
	}
	return names.some((name) => DRAFT_REFUSED_HOSTS.has(name));
}

/**
 * Whether the request renders in Draft Mode whatever it carries: every name it was routed by
 * (`Host`, each `X-Forwarded-Host`, its `Origin`) is under `.vtex.app`. Any other name, or one
 * this can't read, keeps the cache: forging a header on `torrafaststore.vtex.app` only gets the
 * forger the cached page.
 */
export function rendersUncachedOn(req: NodeReq): boolean {
	const headers = req.headers ?? {};
	const names = routedNames(headers);
	if (!names) return false;
	const origin = header(headers, 'origin');
	if (origin && origin !== 'null') {
		try {
			names.push(new URL(origin).hostname.toLowerCase());
		} catch {
			return false;
		}
	}
	return names.every((name) => name.endsWith(UNCACHED_HOST_SUFFIX) && !DRAFT_REFUSED_HOSTS.has(name));
}

/** Whether a request carries a draft signal at all: only those ask the CMS (no async work otherwise). */
function hasDraftSignal(req: NodeReq): boolean {
	if ((req.url ?? '').includes(`${DRAFT_PARAM}=`)) return true;
	const cookie = header(req.headers ?? {}, 'cookie');
	return cookie !== null && cookie.includes(`${DRAFT_COOKIE}=`);
}

/** The Cookie header without Next's preview cookies: a client never turns Draft Mode on itself. */
export function withoutPreviewCookies(cookie: string): string {
	return cookie
		.split(';')
		.map((part) => part.trim())
		.filter(Boolean)
		.filter((part) => {
			const name = part.split('=', 1)[0].trim();
			return name !== COOKIE_NAME_PRERENDER_BYPASS && name !== COOKIE_NAME_PRERENDER_DATA;
		})
		.join('; ');
}

function appendSetCookie(res: NodeRes, cookie: string): void {
	try {
		const existing = res.getHeader('Set-Cookie');
		const next =
			existing == null
				? [cookie]
				: Array.isArray(existing)
					? [...(existing as string[]), cookie]
					: [String(existing), cookie];
		res.setHeader('Set-Cookie', next);
	} catch {
		// Headers already sent: the `?__draft=` param still works for this request.
	}
}

function findPrepareOwner(start: object | null): { prepare: Prepare } | null {
	for (let proto = start; proto; proto = Object.getPrototypeOf(proto)) {
		if (Object.prototype.hasOwnProperty.call(proto, 'prepare')) return proto as { prepare: Prepare };
	}
	return null;
}

const NO_DRAFT: [string | null, string | null] = [null, null];

/** The draft a request renders and the cookie to set, from the CMS: `[pointer, setCookie]`. */
async function decideDraft(decider: DraftDecider, req: NodeReq): Promise<[string | null, string | null]> {
	if (refusesDraftsOn(req)) return NO_DRAFT;
	if (!(await decider.releaseReady().catch(() => false))) return NO_DRAFT;
	const request = requestLike(req);
	return Promise.all([
		decider.draftPointer(request).catch(() => null),
		decider.draftCookie(request).catch(() => null),
	]);
}

/**
 * Install the `prepare()` wrapper. Idempotent and best-effort: any failure leaves Next untouched
 * (drafts stay off) rather than breaking published rendering.
 */
export function patchNextPreviewForDraft(decider: DraftDecider): void {
	const globalState = globalThis as typeof globalThis & Record<PropertyKey, unknown>;
	if (globalState[PATCH_KEY]) return;

	try {
		const { PagesRouteModule } = nodeRequire(PAGES_ROUTE_MODULE) as { PagesRouteModule?: { prototype: object } };
		const owner = findPrepareOwner(PagesRouteModule?.prototype ?? null);
		if (!owner) {
			console.warn('[deco-cms] Next route module has no prepare(); ?__draft= disabled');
			return;
		}
		const jwt = nodeRequire(JSON_WEB_TOKEN) as { sign(payload: object, key: string, options: object): string };
		const { encryptWithSecret } = nodeRequire(CRYPTO_UTILS) as {
			encryptWithSecret(secret: Buffer, data: string): string;
		};
		const signPreviewData = (data: object, preview: PreviewProps): string =>
			jwt.sign(
				{ data: encryptWithSecret(Buffer.from(preview.previewModeEncryptionKey), JSON.stringify(data)) },
				preview.previewModeSigningKey,
				{ algorithm: 'HS256' },
			);

		const original = owner.prepare;
		owner.prepare = async function prepare(req, res, options) {
			const headers = req?.headers;
			const cookie = headers ? header(headers, 'cookie') : null;
			if (headers && cookie !== null) {
				const stripped = withoutPreviewCookies(cookie);
				if (stripped !== cookie) headers.cookie = stripped;
			}
			// Read before `prepare()`, which normalizes the request URL.
			const decision = req && res && hasDraftSignal(req) ? decideDraft(decider, req) : null;
			const uncached = req ? rendersUncachedOn(req) : false;

			const result = await original.call(this, req, res, options);
			if (!result || !res || !headers) return result;

			const [pointer, setCookie] = decision ? await decision : NO_DRAFT;
			if (setCookie) appendSetCookie(res, setCookie);
			// A revalidation must regenerate published HTML.
			if (result.isOnDemandRevalidate) return result;
			if (!pointer && !setCookie && !uncached) return result;
			try {
				const { preview } = result.prerenderManifest;
				const cookies = [header(headers, 'cookie'), `${COOKIE_NAME_PRERENDER_BYPASS}=${preview.previewModeId}`];
				// `releaseId` is what @faststore/core maps to the CMS `branchId`.
				if (pointer)
					cookies.push(`${COOKIE_NAME_PRERENDER_DATA}=${signPreviewData({ releaseId: pointer }, preview)}`);
				headers.cookie = cookies.filter(Boolean).join('; ');
				result.isDraftMode = true;
				if (pointer) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
			} catch {
				// A draft that cannot be set up renders the release.
			}
			return result;
		};

		globalState[PATCH_KEY] = true;
		console.log('[deco-cms] patched Next route module prepare() for ?__draft= previews');
	} catch (error) {
		console.warn('[deco-cms] could not patch Next preview for ?__draft=:', error);
	}
}
