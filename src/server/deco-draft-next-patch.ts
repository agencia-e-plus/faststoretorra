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
 * `@vtex/client-cp`): when the request carries a valid `?__draft=<pointer>` on
 * an allowed host, we return a synthetic previewData `{ releaseId: <pointer> }`.
 * That flows through `@faststore/core`'s content service (`isBranchPreview` →
 * `previewEntryBySlug({ branchId: <pointer> })`) into the CMS client patch,
 * which resolves the pulled draft decofile. No `/api/preview`, no cookie
 * signing, no page rewrite — `?__draft=` is read directly, server-side.
 *
 * The pointer is also stamped onto the request via `SYMBOL_PREVIEW_DATA`, the
 * same per-request memo the original reads first — so whichever copy of
 * `tryGetPreviewData` the render path captured (route-module re-requires it per
 * request; `render.ts` caches it in a module local) returns the same draft.
 */

import {
	clearedDraftCookie,
	draftCookie,
	draftFromRequest,
	draftHostFromHeaders,
	isDraftHostAllowed,
	parseDraftPointer,
} from './deco-draft';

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

type NodeReq = {
	url?: string;
	headers?: Record<string, string | string[] | undefined>;
	socket?: { encrypted?: boolean };
	[key: PropertyKey]: unknown;
};
type NodeRes = { getHeader(name: string): unknown; setHeader(name: string, value: unknown): void };
type TryGetPreviewData = (req: NodeReq, res: NodeRes, options: unknown, multiZoneDraftMode?: boolean) => unknown;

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

function isSecureRequest(req: NodeReq): boolean {
	const proto = req.headers?.['x-forwarded-proto'];
	const value = Array.isArray(proto) ? proto[0] : proto;
	if (typeof value === 'string') return value.split(',')[0].trim() === 'https';
	return Boolean(req.socket?.encrypted);
}

/**
 * Install the `tryGetPreviewData` monkey-patch. Idempotent, best-effort: any
 * failure leaves Next untouched (draft preview simply stays off) rather than
 * breaking page rendering.
 */
export function patchNextPreviewForDraft(): void {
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

				const draft = draftFromRequest(req?.url ?? '', req?.headers?.cookie as string | undefined);
				if (draft.kind === 'off') {
					appendSetCookie(res, clearedDraftCookie());
					// fall through → published render
				} else if (
					draft.kind === 'pointer' &&
					parseDraftPointer(draft.pointer) &&
					isDraftHostAllowed(draftHostFromHeaders(req?.headers ?? {}))
				) {
					if (draft.fromParam) appendSetCookie(res, draftCookie(draft.pointer, isSecureRequest(req)));
					// Synthetic previewData: `releaseId` is what @faststore/core maps to
					// the CMS `branchId`, which the client patch reads as the draft pointer.
					const data = { releaseId: draft.pointer };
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
				}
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
