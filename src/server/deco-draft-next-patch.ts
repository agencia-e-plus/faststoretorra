/**
 * Fast Preview entry point: teaches Next's Pages Router to honour `?__draft=`.
 *
 * FastStore's CMS pages are SSG (`getStaticProps`), so a normal request never
 * runs page code and never sees the query string; a bare `?__draft=` would be
 * served the static HTML. The FastStore CLI also forbids the store from adding
 * a `middleware`/`proxy` or an `/api/*` route, so there is no place to enable
 * Next Preview Mode from the storefront itself.
 *
 * The seam that IS reachable: Next decides "serve from cache vs render fresh"
 * from `tryGetPreviewData(req, …)`: the pages route module's `prepare()` sets
 * `isDraftMode = previewData !== false`, and the pages handler only computes an
 * SSG `cacheKey` when `!isDraftMode`. So a non-`false` return bypasses the SSG
 * cache AND makes `getStaticProps` run per-request with that value as
 * `context.previewData`.
 *
 * Next serves pages from its compiled runtimes
 * (`next/dist/compiled/next-server/pages.runtime.{dev,prod}.js`), each with its
 * own inlined `tryGetPreviewData`, so no `require.cache` swap reaches it.
 * scripts/patch-next-preview-hook.cjs (postinstall + build) adds one line to
 * both: `globalThis.__decoTryGetPreviewData?.(req, res)`, whose result Next
 * returns unless it is `undefined`. This module registers that hook. This is
 * site-owned glue: FastStore has no supported hook for it, and
 * `@decocms/blocks` has no framework binding.
 *
 * Which request previews is decided by `@decocms/blocks`: `cms.draftPointer`
 * (`?__draft=` or the draft cookie, on a host the `CMS` block's
 * `preview.hosts` allows) and `cms.draftCookie` (the `Set-Cookie` that starts
 * or ends a preview). Both are async, and `tryGetPreviewData` is synchronous,
 * so the hook:
 *
 * 1. answers synchronously from what it can see (a draft signal is present, and
 *    the request's host isn't one the CMS already refused), returning a
 *    synthetic `{ releaseId: <token> }`; `@faststore/core`'s content service
 *    forwards `releaseId` as the CMS `branchId`;
 * 2. starts `cms.draftPointer`/`cms.draftCookie` for the request under that
 *    token; the CMS client patch awaits them before resolving content, so a
 *    host the CMS refuses gets the release (and is remembered, so its next
 *    `?__draft=` request is served from the SSG cache again).
 *
 * Next calls `tryGetPreviewData` twice per page request (route `prepare()` and
 * the renderer), so the hook memoises its answer on the request.
 */

import type { CMS } from '@decocms/blocks';

const PATCH_KEY = Symbol.for('faststore.decoCms.nextPreviewPatch');
/** The global the patched Next runtime calls (scripts/patch-next-preview-hook.cjs). */
const HOOK = '__decoTryGetPreviewData';
/** Per-request memo: Next asks twice per request, and both must get the same token. */
const MEMO = Symbol.for('faststore.decoCms.previewData');

/** `?__draft=` — the query parameter of the draft pointer contract. */
const DRAFT_PARAM = '__draft';
/**
 * The cookie `cms.draftCookie` writes (`@decocms/blocks` doesn't export its name). Only used to
 * notice that a request *may* carry a draft; `cms.draftPointer` reads and judges it.
 */
const DRAFT_COOKIE = '__deco_draft';
/** The prefix of the `releaseId` tokens this patch hands FastStore. */
export const DRAFT_TOKEN_PREFIX = 'deco-draft-request:';

type NodeReq = {
	url?: string;
	headers?: Record<string, string | string[] | undefined>;
	socket?: { encrypted?: boolean };
	[key: PropertyKey]: unknown;
};
type NodeRes = { getHeader(name: string): unknown; setHeader(name: string, value: unknown): void };
/** The hook's contract: preview data for Next, or `undefined` to let Next decide. */
type PreviewHook = (req: NodeReq, res: NodeRes) => unknown;

/** What a token stands for: the CMS's answer for that request. */
type DraftRequest = { pointer: Promise<string | null>; cookie: Promise<void> };

const draftRequests = new Map<string, DraftRequest>();
const DRAFT_REQUEST_TTL_MS = 120_000;
let sequence = 0;

/**
 * Hosts the CMS refused a draft on. Bounded: the key is request input. A host
 * missing from it (first sight, or evicted) gets the per-request render once.
 */
const refusedHosts = new Set<string>();
const MAX_REFUSED_HOSTS = 256;

/**
 * The draft pointer the CMS allows for a `releaseId` this patch issued: `null` for the
 * release (host refused, `?__draft=off`), `undefined` when `branchId` isn't one of ours.
 * Waits for the request's `Set-Cookie` too, so it is set before the page renders.
 */
export async function draftPointerForBranch(branchId: string | undefined): Promise<string | null | undefined> {
	if (!branchId?.startsWith(DRAFT_TOKEN_PREFIX)) return undefined;
	const request = draftRequests.get(branchId);
	if (!request) return null;
	const [pointer] = await Promise.all([request.pointer, request.cookie]);
	return pointer;
}

function header(req: NodeReq, name: string): string | null {
	const value = req.headers?.[name];
	return (Array.isArray(value) ? value[0] : value) ?? null;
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
		// A response that rejects header writes (already sent) just means no
		// persistence cookie — the `?__draft=` param still works this request.
	}
}

/** The request as `@decocms/blocks` reads it: its public URL (forwarded host and scheme) and headers. */
function requestLike(req: NodeReq): { url: string; headers: { get(name: string): string | null } } {
	const host = header(req, 'x-forwarded-host')?.split(',')[0].trim() || header(req, 'host') || 'localhost';
	const forwardedProto = header(req, 'x-forwarded-proto')?.split(',')[0].trim();
	const proto = forwardedProto || (req.socket?.encrypted ? 'https' : 'http');
	return {
		url: `${proto}://${host}${req.url ?? '/'}`,
		headers: { get: (name: string) => header(req, name.toLowerCase()) },
	};
}

function draftParam(url: string): string | null {
	try {
		return new URL(url).searchParams.get(DRAFT_PARAM);
	} catch {
		return null;
	}
}

function draftCookie(cookieHeader: string | null): string | null {
	for (const part of cookieHeader?.split(';') ?? []) {
		const trimmed = part.trim();
		if (!trimmed.startsWith(`${DRAFT_COOKIE}=`)) continue;
		try {
			return decodeURIComponent(trimmed.slice(DRAFT_COOKIE.length + 1));
		} catch {
			return null;
		}
	}
	return null;
}

function hostOf(url: string): string {
	try {
		return new URL(url).host.toLowerCase();
	} catch {
		return '';
	}
}

/**
 * Answer `tryGetPreviewData` for a request: synthetic preview data when it carries a draft
 * signal on a host the CMS hasn't refused, otherwise `undefined` (Next's own logic).
 */
export function createPreviewHook(
	cms: Pick<CMS, 'draftPointer' | 'draftCookie'>,
	parseDraftPointer: (raw: string) => unknown,
): PreviewHook {
	// Only a value that parses as a pointer is a draft signal: `?__draft=<junk>` on a production
	// host must not switch a static page to a per-request render.
	const isPointer = (value: string | null) => value !== null && parseDraftPointer(value) !== null;
	return (req, res) => {
		try {
			if (MEMO in req) return req[MEMO];

			const request = requestLike(req);
			const param = draftParam(request.url);
			const signal =
				param === null
					? isPointer(draftCookie(request.headers.get('cookie')))
					: param === 'off' || isPointer(param);
			if (!signal) return undefined;
			const cookie = cms
				.draftCookie(request)
				.then((value) => {
					if (value) appendSetCookie(res, value);
				})
				.catch(() => undefined);
			const host = hostOf(request.url);
			if (param === 'off' || refusedHosts.has(host)) return memo(req, undefined);

			const pointer = cms.draftPointer(request).catch(() => null);
			void pointer.then((allowed) => {
				if (allowed !== null || !host) return;
				refusedHosts.add(host);
				if (refusedHosts.size > MAX_REFUSED_HOSTS)
					refusedHosts.delete(refusedHosts.values().next().value as string);
			});
			const token = `${DRAFT_TOKEN_PREFIX}${++sequence}`;
			draftRequests.set(token, { pointer, cookie });
			setTimeout(() => draftRequests.delete(token), DRAFT_REQUEST_TTL_MS).unref?.();

			// Synthetic previewData: `releaseId` is what @faststore/core maps to the CMS
			// `branchId`, which the client patch resolves through `draftPointerForBranch`.
			return memo(req, { releaseId: token });
		} catch {
			// Any parsing/validation error: behave exactly like vanilla Next.
			return undefined;
		}
	};
}

function memo<T>(req: NodeReq, value: T): T {
	try {
		Object.defineProperty(req, MEMO, { value, enumerable: false, configurable: true });
	} catch {
		// Non-extensible request: the second call recomputes (and only re-reads the same signal).
	}
	return value;
}

/** Register the hook the patched Next runtime calls. Idempotent. */
export function patchNextPreviewForDraft(cms: CMS, parseDraftPointer: (raw: string) => unknown): void {
	const globalState = globalThis as typeof globalThis & Record<PropertyKey, unknown>;
	if (globalState[PATCH_KEY]) return;
	globalState[HOOK] = createPreviewHook(cms, parseDraftPointer);
	globalState[PATCH_KEY] = true;
	console.log('[deco-cms] registered the Next tryGetPreviewData hook for ?__draft= fast preview');
}
