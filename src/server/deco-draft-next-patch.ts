/**
 * Fast Preview entry point — teaches Next's Pages Router to honour `?__draft=`.
 *
 * FastStore's CMS pages are SSG (`getStaticProps`), so a normal request never
 * runs page code and never sees the query string — a bare `?__draft=` would be
 * served the static HTML. The FastStore CLI also forbids the store from adding
 * a `middleware`/`proxy` or an `/api/*` route, so there is no place to enable
 * Next Preview Mode from the storefront itself.
 *
 * The seam that IS reachable: the route module's `prepare()`, whose `isDraftMode`
 * tells the pages handler to skip the SSG cache. Pages run from a precompiled
 * runtime (`next/dist/compiled/next-server/pages.runtime.*.js`) holding private
 * copies of `tryGetPreviewData` and its `req` memo symbol, so neither can be
 * replaced from outside. We wrap `prepare()` on that runtime's class instead:
 * for a valid `?__draft=<pointer>` on an allowed host it sets `isDraftMode` and
 * adds real Preview Mode cookies to this request's headers. Render then validates
 * them and passes `{ releaseId: <pointer> }` as `context.previewData`, which
 * `@faststore/core`'s content service (`isBranchPreview` →
 * `previewEntryBySlug({ branchId: <pointer> })`) hands to the CMS client patch.
 *
 * The cookies only live on the in-process request; they are never sent to the
 * browser, which only carries `__deco_draft`.
 *
 * `scripts/deco/deco-draft-next.test.ts` runs this against a real Next build, so
 * a Next upgrade that moves the seam fails there instead of silently serving
 * published content.
 */

import {
	clearedDraftCookie,
	draftCookie,
	draftFromRequest,
	draftHostsFromHeaders,
	isDraftHostAllowed,
	parseDraftPointer,
} from './deco-draft';

// Resolve the REAL Node require even when this module is webpack-bundled into
// the Next server build (`__non_webpack_require__` is injected by webpack; the
// `typeof` guard keeps it safe when running un-bundled). Next externalises its
// compiled runtime, so this loads the same instance the page's route module uses.
declare const __non_webpack_require__: NodeRequire | undefined;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeRequire: NodeRequire = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;

const PATCH_KEY = Symbol.for('faststore.decoCms.nextPreviewPatch');

// Picks the same runtime bundle the page's route module was built against.
const PAGES_ROUTE_MODULE = 'next/dist/server/route-modules/pages/module.compiled';
const JSON_WEB_TOKEN = 'next/dist/compiled/jsonwebtoken';
const CRYPTO_UTILS = 'next/dist/server/crypto-utils';

const COOKIE_NAME_PRERENDER_BYPASS = '__prerender_bypass';
const COOKIE_NAME_PRERENDER_DATA = '__next_preview_data';

type NodeReq = {
	url?: string;
	headers?: Record<string, string | string[] | undefined>;
	socket?: { encrypted?: boolean };
};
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
type SignPreviewData = (data: object, preview: PreviewProps) => string;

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

function findPrepareOwner(start: object | null): { prepare: Prepare } | null {
	for (let proto = start; proto; proto = Object.getPrototypeOf(proto)) {
		if (Object.prototype.hasOwnProperty.call(proto, 'prepare')) return proto as { prepare: Prepare };
	}
	return null;
}

/**
 * Install the `prepare()` wrapper. Idempotent, best-effort: any failure leaves
 * Next untouched (draft preview simply stays off) rather than breaking page
 * rendering.
 */
export function patchNextPreviewForDraft(): void {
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
		const signPreviewData: SignPreviewData = (data, preview) =>
			jwt.sign(
				{ data: encryptWithSecret(Buffer.from(preview.previewModeEncryptionKey), JSON.stringify(data)) },
				preview.previewModeSigningKey,
				{ algorithm: 'HS256' },
			);

		const original = owner.prepare;
		owner.prepare = async function prepare(req, res, options) {
			// Read before `prepare()`, which normalizes the request URL.
			let draft: ReturnType<typeof draftFromRequest> = { kind: 'none' };
			try {
				draft = draftFromRequest(req?.url ?? '', req?.headers?.cookie as string | undefined);
			} catch {
				// Any parsing error → behave exactly like vanilla Next.
			}

			const result = await original.call(this, req, res, options);
			if (!result || !res) return result;

			if (draft.kind === 'off') {
				appendSetCookie(res, clearedDraftCookie(isSecureRequest(req)));
				return result;
			}
			// A revalidation must regenerate published HTML, and a native preview
			// session already has its data memoized on `req`.
			if (draft.kind !== 'pointer' || result.isDraftMode || result.isOnDemandRevalidate) return result;

			try {
				const headers = req.headers ?? {};
				if (
					!parseDraftPointer(draft.pointer) ||
					!draftHostsFromHeaders(headers).some((h) => isDraftHostAllowed(h))
				) {
					return result;
				}
				const { preview } = result.prerenderManifest;
				// `releaseId` is what @faststore/core maps to the CMS `branchId`, which
				// the client patch reads as the draft pointer.
				const token = signPreviewData({ releaseId: draft.pointer }, preview);
				headers.cookie = [
					headers.cookie,
					`${COOKIE_NAME_PRERENDER_BYPASS}=${preview.previewModeId}`,
					`${COOKIE_NAME_PRERENDER_DATA}=${token}`,
				]
					.filter(Boolean)
					.join('; ');
				result.isDraftMode = true;
				if (draft.fromParam) appendSetCookie(res, draftCookie(draft.pointer, isSecureRequest(req)));
			} catch {
				// A draft that cannot be set up degrades to published.
			}
			return result;
		};

		globalState[PATCH_KEY] = true;
		console.log('[deco-cms] patched Next route module prepare() for ?__draft= fast preview');
	} catch (error) {
		console.warn('[deco-cms] could not patch Next preview for ?__draft=:', error);
	}
}
