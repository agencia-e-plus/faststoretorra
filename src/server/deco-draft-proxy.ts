/**
 * Draft preview (`?__draft=`), decided in FastStore's request proxy.
 *
 * FastStore's CMS pages are ISR (`getStaticProps` with `revalidate`), so a normal request never
 * runs page code and never sees the query string. The store can't add a proxy of its own (the
 * FastStore CLI owns the app), but `@faststore/core` ships one (`src/proxy.ts`, the password gate
 * and locale rewrites), which Next 16 runs on the Node.js runtime in the server process.
 * patches/@faststore+core+4.10.2+003+deco-draft-proxy.patch makes it ask this module about every
 * request it handles and forward what it answers, with `NextResponse.next({ request: { headers } })`
 * (or `rewrite(url, { request: { headers } })` for a locale rewrite). So, on the FORWARDED request
 * only:
 *
 * - client-sent `__prerender_bypass` / `__next_preview_data` are dropped from the Cookie header
 *   (every request: Draft Mode is never the client's to turn on);
 * - a request that renders in Draft Mode gets `__prerender_bypass=<this build's preview mode id>`
 *   appended, plus, for a draft, a `__next_preview_data` signed with this build's keys carrying
 *   `{ releaseId: <pointer> }`. Next then renders the page at request time (no ISR read or write),
 *   and `@faststore/core`'s content service forwards `releaseId` as `branchId` to the CMS client
 *   patch (src/server/deco-cms-adapter.ts), which reads that draft.
 *
 * Neither cookie is ever set on the response: the browser only carries the CMS's own draft cookie
 * (`__deco_draft`, from `cms.draftCookie`). A Draft Mode response is `private, no-cache, no-store`
 * (Next's headers); a drafted one is also `noindex`. Published pages stay ISR.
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
 * Only page and page-data requests get Next's preview cookies: `/api/*` and the store's external
 * rewrites (`/sitemap…`, `/.well-known/…`, discovery.config.js) forward request headers to VTEX and
 * other origins, and the bypass cookie is this build's secret. `DECO_ALLOWED_PREVIEW_HOSTS=none`
 * turns all of it off. A draft that cannot be set up renders the release; this module never throws
 * into the proxy.
 *
 * FastStore's own preview route (`/api/preview`, Content Platform previews, which mean nothing
 * here) is not served (`isRetiredPreviewRoute`): it signs Next's preview cookies for any visitor,
 * and paths the proxy never sees (a last segment with a dot) would honour them.
 *
 * `scripts/deco/deco-draft-proxy.test.ts` runs it in a real `next build` + `next start`.
 */
import { createDraftDecider, DRAFT_REFUSED_HOSTS, PREVIEWS_DISABLED, UNCACHED_HOST_SUFFIX } from './deco-cms-options';
import { decoCms, decoRuntime, releaseHeld } from './deco-cms';

// Resolve the REAL Node require even when this module is webpack-bundled into the proxy
// (`__non_webpack_require__` is injected by webpack): Next's own modules and the build output are
// read from disk, not bundled.
declare const __non_webpack_require__: NodeRequire | undefined;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeRequire: NodeRequire = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;

const COOKIE_NAME_PRERENDER_BYPASS = '__prerender_bypass';
const COOKIE_NAME_PRERENDER_DATA = '__next_preview_data';
/** The draft names of the Deco CMS contract (`@decocms/blocks` reads the same ones). */
const DRAFT_PARAM = '__draft';
const DRAFT_COOKIE = '__deco_draft';
/** Next's on-demand revalidation: it must regenerate published HTML. */
const REVALIDATE_HEADER = 'x-prerender-revalidate';
/** Paths that never render a page here: API routes and the external rewrites of discovery.config.js. */
const NOT_A_PAGE = /^\/(?:api(?:\/|$)|sitemap(?:\.xml$|\/|$)|\.well-known\/)/;
/** FastStore's Content Platform preview route (core `src/pages/api/preview.ts`). */
const FASTSTORE_PREVIEW_ROUTE = /^\/api\/preview(?:\/|$)/;

/**
 * `pathname` as the proxy sees it and as Next may route it: Next percent-decodes a path when it
 * looks the page up, so `/api/%70review` is `/api/preview` (decoded twice, to fail closed).
 */
function routedForms(pathname: string): string[] {
	const forms = [pathname];
	for (let i = 0; i < 2; i++) {
		try {
			const decoded = decodeURIComponent(forms[forms.length - 1]);
			if (decoded === forms[forms.length - 1]) break;
			forms.push(decoded);
		} catch {
			break;
		}
	}
	return forms;
}

/** Whether the proxy must answer 404 for `pathname`: FastStore's preview route, which Deco drafts replace. */
export function isRetiredPreviewRoute(pathname: string): boolean {
	return routedForms(pathname).some((form) => FASTSTORE_PREVIEW_ROUTE.test(form));
}

/** The request's pathname (`/` when its URL can't be read). */
function pathnameOf(request: ProxyRequest): string {
	try {
		return new URL(request.url).pathname;
	} catch {
		return '/';
	}
}

type HeadersLike = { get(name: string): string | null };
/** The request as the proxy hands it over (a `NextRequest` is one). */
export type ProxyRequest = { url: string; headers: Headers };
/** The request as `@decocms/blocks` reads it: its URL on the raw `Host`, and its headers. */
export type DraftRequest = { url: string; headers: HeadersLike };

/** What decides a request's draft: the CMS, with the store's policy (src/server/deco-cms-options.ts). */
export type DraftDecider = {
	/** The draft pointer the request may render, or null for the release. */
	draftPointer(request: DraftRequest): Promise<string | null>;
	/** The `Set-Cookie` that starts (a valid `?__draft=`) or ends (`?__draft=off`) a preview, if any. */
	draftCookie(request: DraftRequest): Promise<string | null>;
	/** Whether the process holds the release index (it never rejects). */
	releaseReady(): Promise<boolean>;
};

/** What the proxy forwards for one request. */
export type DraftForward = {
	/** The request headers to forward, or null to forward the request as it came. */
	requestHeaders: Headers | null;
	/** Adds the preview's response headers (the draft cookie, `noindex`) to the proxy's response. */
	apply<R extends { headers: Headers }>(response: R): R;
};

type PreviewProps = { previewModeId: string; previewModeSigningKey: string; previewModeEncryptionKey: string };

/** The hostname in a `Host`-style value, lowercased, without a trailing dot, or null if it is not one. */
function hostnameOf(value: string | null | undefined): string | null {
	const raw = value?.trim();
	if (!raw) return null;
	try {
		const parsed = new URL(`http://${raw}`);
		if (parsed.pathname !== '/' || parsed.username || parsed.search) return null;
		return parsed.hostname.toLowerCase().replace(/\.$/, '');
	} catch {
		return null;
	}
}

/** The names a request was routed by: its `Host`, then each `X-Forwarded-Host` (null: one isn't a host). */
function routedNames(headers: HeadersLike): string[] | null {
	const host = hostnameOf(headers.get('host'));
	if (!host) return null;
	const names = [host];
	for (const value of (headers.get('x-forwarded-host') ?? '').split(',')) {
		if (!value.trim()) continue;
		const name = hostnameOf(value);
		if (!name) return null;
		names.push(name);
	}
	return names;
}

/**
 * The request on its raw `Host`: under `next start` the proxy's URL names the server's bind
 * address, which would make the SDK's host check refuse every draft.
 */
export function requestLike(request: ProxyRequest): DraftRequest {
	const host = request.headers.get('host')?.trim() || 'localhost';
	let target = '/';
	let protocol = 'http:';
	try {
		const url = new URL(request.url);
		target = `${url.pathname}${url.search}`;
		protocol = url.protocol;
	} catch {
		// An unparsable URL: the path is unknown, the host still decides.
	}
	const proto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() || protocol.replace(/:$/, '');
	return { url: `${proto}://${host}${target}`, headers: request.headers };
}

/**
 * Whether a draft must never be honoured: the request names a production host anywhere (its URL,
 * `Host`, any `X-Forwarded-Host`), or a name that can't be read (fail closed: it might be one).
 */
export function refusesDraftsOn(request: ProxyRequest): boolean {
	const names = routedNames(request.headers);
	if (names === null) return true;
	try {
		names.push(new URL(request.url).hostname.toLowerCase());
	} catch {
		// An unparsable URL carries no host to allow either.
	}
	return names.some((name) => DRAFT_REFUSED_HOSTS.has(name));
}

/**
 * Whether the request renders in Draft Mode whatever it carries: every name it was routed by
 * (`Host`, each `X-Forwarded-Host`, its `Origin`) is under `.vtex.app`. Any other name, or one
 * this can't read, keeps the cache: forging a header on `torrafaststore.vtex.app` only gets the
 * forger the cached page.
 */
export function rendersUncachedOn(request: ProxyRequest): boolean {
	const names = routedNames(request.headers);
	if (!names) return false;
	const origin = request.headers.get('origin');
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
function hasDraftSignal(request: ProxyRequest): boolean {
	try {
		if (new URL(request.url).searchParams.has(DRAFT_PARAM)) return true;
	} catch {
		if (request.url.includes(`${DRAFT_PARAM}=`)) return true;
	}
	const cookie = request.headers.get('cookie');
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

let previewPropsMemo: PreviewProps | null = null;

/**
 * The build's preview keys (`prerender-manifest.json`'s `preview`). Next injects them only into
 * edge builds; under the Node.js proxy they are read from the build the server runs: the folder
 * Next loaded this proxy from (`<distDir>/server/middleware.js`, in Node's module cache), else
 * where `faststore start` (`next start .faststore`) and `next start`/`next dev` keep it.
 */
export function previewProps(): PreviewProps | null {
	if (previewPropsMemo) return previewPropsMemo;
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const { readFileSync } = nodeRequire('node:fs') as typeof import('node:fs');
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	const { dirname, join } = nodeRequire('node:path') as typeof import('node:path');
	const dirs: string[] = [];
	for (const file of Object.keys(nodeRequire.cache ?? {})) {
		if (/[\\/]server[\\/]middleware\.js$/.test(file)) dirs.push(dirname(dirname(file)));
	}
	const cwd = process.cwd();
	dirs.push(
		join(cwd, '.faststore', '.next'),
		join(cwd, '.next'),
		join(cwd, '.faststore', '.next', 'dev'),
		join(cwd, '.next', 'dev'),
	);
	for (const dir of dirs) {
		try {
			const { preview } = JSON.parse(readFileSync(join(dir, 'prerender-manifest.json'), 'utf8')) as {
				preview?: Partial<PreviewProps>;
			};
			if (preview?.previewModeId && preview.previewModeSigningKey && preview.previewModeEncryptionKey) {
				return (previewPropsMemo = preview as PreviewProps);
			}
		} catch {
			// Not this one; try the next.
		}
	}
	return null;
}

/** `__next_preview_data` for `data`, as Next's `res.setPreviewData` writes it. */
function signPreviewData(data: object, preview: PreviewProps): string {
	const jwt = nodeRequire('next/dist/compiled/jsonwebtoken') as {
		sign(payload: object, key: string, options: object): string;
	};
	const { encryptWithSecret } = nodeRequire('next/dist/server/crypto-utils') as {
		encryptWithSecret(secret: Buffer, data: string): string;
	};
	return jwt.sign(
		{ data: encryptWithSecret(Buffer.from(preview.previewModeEncryptionKey), JSON.stringify(data)) },
		preview.previewModeSigningKey,
		{ algorithm: 'HS256' },
	);
}

const NO_DRAFT: [string | null, string | null] = [null, null];

/** The draft a request renders and the cookie to set, from the CMS: `[pointer, setCookie]`. */
async function decideDraft(decider: DraftDecider, request: ProxyRequest): Promise<[string | null, string | null]> {
	if (refusesDraftsOn(request)) return NO_DRAFT;
	if (!(await decider.releaseReady().catch(() => false))) return NO_DRAFT;
	const draftRequest = requestLike(request);
	return Promise.all([
		decider.draftPointer(draftRequest).catch(() => null),
		decider.draftCookie(draftRequest).catch(() => null),
	]);
}

let warnedNoPreviewProps = false;

/** The forward for a Cookie header: `cookies` replace it (null: forward the request as it came). */
function forwardWith(request: ProxyRequest, cookies: string[]): Headers | null {
	const forwarded = cookies.filter(Boolean).join('; ');
	if (forwarded === (request.headers.get('cookie') ?? '')) return null;
	const headers = new Headers(request.headers);
	if (forwarded) headers.set('cookie', forwarded);
	else headers.delete('cookie');
	return headers;
}

/** Only the client-sent preview cookies dropped: what every request gets, whatever else fails. */
function strippedOnly(request: ProxyRequest): DraftForward {
	const cookie = request.headers.get('cookie');
	return {
		requestHeaders: cookie === null ? null : forwardWith(request, [withoutPreviewCookies(cookie)]),
		apply: (response) => response,
	};
}

/** What to forward for `request`, decided by `decider` (exported for tests; the proxy calls `decoDraftFor`). */
export async function draftForward(decider: DraftDecider, request: ProxyRequest): Promise<DraftForward> {
	const notAPage = routedForms(pathnameOf(request)).some((form) => NOT_A_PAGE.test(form));
	if (PREVIEWS_DISABLED || request.headers.get(REVALIDATE_HEADER) || notAPage) {
		return strippedOnly(request);
	}
	let [pointer, setCookie] = hasDraftSignal(request) ? await decideDraft(decider, request) : NO_DRAFT;
	if (pointer === null && setCookie === null && !rendersUncachedOn(request)) return strippedOnly(request);

	// Draft Mode: Next's own bypass cookie (this build's id), and the pointer as signed preview data.
	const draftCookies: string[] = [];
	try {
		const preview = previewProps();
		if (!preview) throw new Error('no prerender-manifest.json with preview keys found');
		draftCookies.push(`${COOKIE_NAME_PRERENDER_BYPASS}=${preview.previewModeId}`);
		// `releaseId` is what @faststore/core maps to the CMS `branchId`.
		if (pointer)
			draftCookies.push(`${COOKIE_NAME_PRERENDER_DATA}=${signPreviewData({ releaseId: pointer }, preview)}`);
	} catch (error) {
		// A draft that cannot be set up renders the release (the cookie still starts or ends it).
		if (!warnedNoPreviewProps) {
			warnedNoPreviewProps = true;
			console.error(
				'[deco-cms] Draft Mode unavailable; rendering the release:',
				(error as Error)?.message ?? error,
			);
		}
		pointer = null;
		draftCookies.length = 0;
	}
	const cookie = request.headers.get('cookie');
	return {
		requestHeaders: forwardWith(request, [cookie === null ? '' : withoutPreviewCookies(cookie), ...draftCookies]),
		apply(response) {
			if (setCookie) response.headers.append('set-cookie', setCookie);
			if (pointer) response.headers.set('x-robots-tag', 'noindex, nofollow');
			return response;
		},
	};
}

let decider: DraftDecider | null = null;

/**
 * What FastStore's proxy forwards for `request` (patches/@faststore+core+4.10.2+003+deco-draft-proxy.patch
 * calls it for every request it lets through). Never rejects: on any failure the request renders
 * the release (client-sent preview cookies still dropped).
 */
export async function decoDraftFor(request: ProxyRequest): Promise<DraftForward> {
	try {
		if (!decider) {
			const cms = decoCms();
			// Only a draft of this store's Studio site renders: the SDK accepts any site's pointer on
			// an allowed draft host, and a draft renders, raw HTML fields included, on the preview hosts.
			decider = createDraftDecider(cms, decoRuntime(), () => releaseHeld(cms));
		}
		return await draftForward(decider, request);
	} catch (error) {
		console.error('[deco-cms] draft proxy failed; rendering the release:', error);
		return strippedOnly(request);
	}
}
