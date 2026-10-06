/**
 * Fast Preview entry point — teaches Next's Pages Router to honour `?__draft=`.
 *
 * FastStore's CMS pages are SSG (`getStaticProps`), so a normal request never
 * runs page code and never sees the query string — a bare `?__draft=` would be
 * served the static HTML. The FastStore CLI also forbids the store from adding
 * a `middleware`/`proxy` or an `/api/*` route, so there is no place to enable
 * Next Preview Mode from the storefront itself.
 *
 * The seam that IS reachable: Next decides "serve from cache vs render fresh"
 * from `tryGetPreviewData(req, …)` — in `route-modules/pages/route-module.ts`'s
 * `prepare()`, `isDraftMode = previewData !== false`, and the pages handler only
 * computes an SSG `cacheKey` when `!isDraftMode`. So a non-`false` return
 * bypasses the SSG cache AND makes `getStaticProps` run per-request with that
 * value as `context.previewData`.
 *
 * We monkey-patch that function (same technique the adapter uses for
 * `@vtex/client-cp`). This is site-owned glue: FastStore has no supported hook
 * for it, and `@decocms/blocks` has no framework binding.
 *
 * Which request previews is decided by `@decocms/blocks`: `cms.draftPointer`
 * (`?__draft=` or the draft cookie, on a host the `CMS` block's
 * `preview.hosts` allows) and `cms.draftCookie` (the `Set-Cookie` that starts
 * or ends a preview). Both are async, and `tryGetPreviewData` is synchronous,
 * so the patch:
 *
 * 1. answers synchronously from what it can see (a draft signal is present, and
 *    the request's host isn't one the CMS already refused), returning a
 *    synthetic `{ releaseId: <token> }` — `@faststore/core`'s content service
 *    forwards `releaseId` as the CMS `branchId`;
 * 2. starts `cms.draftPointer`/`cms.draftCookie` for the request under that
 *    token; the CMS client patch awaits them before resolving content, so a
 *    host the CMS refuses gets the release (and is remembered, so its next
 *    `?__draft=` request is served from the SSG cache again).
 *
 * The token is also stamped onto the request via `SYMBOL_PREVIEW_DATA`, the
 * same per-request memo the original reads first — so whichever copy of
 * `tryGetPreviewData` the render path captured (route-module re-requires it per
 * request; `render.ts` caches it in a module local) returns the same draft.
 */

import type { CMS } from '@decocms/blocks';

// Resolve the REAL Node require even when this module is webpack-bundled into
// the Next server build (`__non_webpack_require__` is injected by webpack; the
// `typeof` guard keeps it safe when running un-bundled). `require.cache` and
// `require.resolve` below are the Node CommonJS registry Next itself uses for
// its `dist/server/*` modules, which are externalised (never webpacked).
declare const __non_webpack_require__: NodeRequire | undefined;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeRequire: NodeRequire = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;

const PATCH_KEY = Symbol.for('faststore.decoCms.nextPreviewPatch');

const TRY_GET_PREVIEW_DATA = 'next/dist/server/api-utils/node/try-get-preview-data';
const API_UTILS = 'next/dist/server/api-utils';

/** `?__draft=` — the query parameter of the draft pointer contract. */
const DRAFT_PARAM = '__draft';
/**
 * The cookie `cms.draftCookie` writes (`@decocms/blocks` doesn't export its name). Only used to
 * notice that a request *may* carry a draft; `cms.draftPointer` reads and judges it.
 */
const DRAFT_COOKIE = 'deco-draft';
/** The prefix of the `releaseId` tokens this patch hands FastStore. */
export const DRAFT_TOKEN_PREFIX = 'deco-draft-request:';

type NodeReq = {
	url?: string;
	headers?: Record<string, string | string[] | undefined>;
	socket?: { encrypted?: boolean };
	[key: PropertyKey]: unknown;
};
type NodeRes = { getHeader(name: string): unknown; setHeader(name: string, value: unknown): void };
type TryGetPreviewData = (req: NodeReq, res: NodeRes, options: unknown, multiZoneDraftMode?: boolean) => unknown;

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

function hasDraftCookie(cookieHeader: string | null): boolean {
	return !!cookieHeader?.split(';').some((part) => part.trim().startsWith(`${DRAFT_COOKIE}=`));
}

function hostOf(url: string): string {
	try {
		return new URL(url).host.toLowerCase();
	} catch {
		return '';
	}
}

/**
 * Install the `tryGetPreviewData` monkey-patch. Idempotent, best-effort: any
 * failure leaves Next untouched (draft preview simply stays off) rather than
 * breaking page rendering.
 */
export function patchNextPreviewForDraft(cms: CMS): void {
	const globalState = globalThis as typeof globalThis & Record<PropertyKey, unknown>;
	if (globalState[PATCH_KEY]) return;

	try {
		const modPath = nodeRequire.resolve(TRY_GET_PREVIEW_DATA);
		// Ensure the module is loaded so it has a `require.cache` entry to swap.
		nodeRequire(modPath);
		const cacheEntry = nodeRequire.cache?.[modPath];
		if (!cacheEntry) {
			console.warn('[deco-cms] Next preview module not in require.cache; ?__draft= disabled');
			return;
		}

		const origExports = cacheEntry.exports as Record<string, unknown>;
		const origFn = origExports.tryGetPreviewData as TryGetPreviewData | undefined;
		if (typeof origFn !== 'function') {
			console.warn('[deco-cms] tryGetPreviewData not found; ?__draft= disabled');
			return;
		}

		const { SYMBOL_PREVIEW_DATA } = nodeRequire(API_UTILS) as { SYMBOL_PREVIEW_DATA: symbol };

		const wrapped: TryGetPreviewData = (req, res, options, multiZoneDraftMode) => {
			try {
				// Mirror the original's per-request memo.
				if (SYMBOL_PREVIEW_DATA in req) return req[SYMBOL_PREVIEW_DATA];

				const request = requestLike(req);
				const param = draftParam(request.url);
				if (param === null && !hasDraftCookie(request.headers.get('cookie'))) {
					return origFn(req, res, options, multiZoneDraftMode);
				}
				const cookie = cms
					.draftCookie(request)
					.then((value) => {
						if (value) appendSetCookie(res, value);
					})
					.catch(() => undefined);
				const host = hostOf(request.url);
				if (param === 'off' || refusedHosts.has(host)) {
					return origFn(req, res, options, multiZoneDraftMode);
				}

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
				const data = { releaseId: token };
				try {
					Object.defineProperty(req, SYMBOL_PREVIEW_DATA, {
						value: data,
						enumerable: false,
						configurable: true,
					});
				} catch {
					// Non-extensible request — returning `data` still drives THIS call.
				}
				return data;
			} catch {
				// Any parsing/validation error → behave exactly like vanilla Next.
			}
			return origFn(req, res, options, multiZoneDraftMode);
		};

		// The export is a non-configurable getter, so it can't be redefined in
		// place. Swap the whole module.exports for a copy that keeps every other
		// export and replaces just `tryGetPreviewData`. `route-module` re-requires
		// this module per request, so the swap takes effect on the next call.
		const descriptors = Object.getOwnPropertyDescriptors(origExports);
		delete descriptors.tryGetPreviewData;
		const newExports: Record<string, unknown> = {};
		Object.defineProperties(newExports, descriptors);
		Object.defineProperty(newExports, 'tryGetPreviewData', {
			value: wrapped,
			enumerable: true,
			configurable: true,
			writable: true,
		});
		cacheEntry.exports = newExports;

		globalState[PATCH_KEY] = true;
		console.log('[deco-cms] patched Next tryGetPreviewData for ?__draft= fast preview');
	} catch (error) {
		console.warn('[deco-cms] could not patch Next preview for ?__draft=:', error);
	}
}
