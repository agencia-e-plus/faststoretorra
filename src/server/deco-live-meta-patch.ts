/**
 * Serve `/live/_meta` from the FastStore deployment (Next wiring).
 *
 * The FastStore CLI forbids the store from adding a `middleware`/`proxy` or an
 * `/api/*` route, so — exactly like the `?__draft=` patch — the only reachable
 * seam is a boot-time monkey-patch of a Next internal. We wrap
 * `BaseServer.prototype.handleRequestImpl(req, res, parsedUrl)`: a `/live/_meta`
 * request is answered directly (manifest + CORS) before Next routing, everything
 * else falls through untouched. `NextNodeServer` calls it with the
 * `NodeNextRequest`/`NodeNextResponse` wrappers whose `.originalResponse` is the raw
 * Node response we write to.
 *
 * We patch `handleRequestImpl`, NOT `handleRequest`: `getRequestHandler` returns
 * `this.handleRequest.bind(this)` once at server boot, so a swap of `handleRequest`
 * could be missed if that bind already happened. `handleRequest` calls
 * `this.handleRequestImpl(...)` by dynamic dispatch on every request, so patching
 * the prototype method is seen regardless of when boot ran relative to the bind.
 *
 * Best-effort and idempotent: any failure leaves Next as-is (the route simply keeps
 * 404ing) rather than breaking page rendering.
 */

import { buildLiveMetaResponse, isLiveMetaPath } from './deco-live-meta';

// Resolve the REAL Node require even when webpack-bundled into the Next server
// build — same rationale as deco-draft-next-patch.ts: `next/dist/server/*` is
// externalised, so the CommonJS registry is where its prototypes live.
declare const __non_webpack_require__: NodeRequire | undefined;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodeRequire: NodeRequire = typeof __non_webpack_require__ !== 'undefined' ? __non_webpack_require__ : require;

const PATCH_KEY = Symbol.for('faststore.decoCms.liveMetaPatch');
const BASE_SERVER = 'next/dist/server/base-server';

type NodeResLike = {
	statusCode: number;
	headersSent?: boolean;
	writableEnded?: boolean;
	setHeader(name: string, value: string): void;
	end(chunk?: string): void;
};
type WrappedRes = { originalResponse?: NodeResLike } & Partial<NodeResLike>;
type WrappedReq = { url?: string; method?: string; headers?: Record<string, string | string[] | undefined> };
type HandleRequest = (this: unknown, req: WrappedReq, res: WrappedRes, parsedUrl?: unknown) => unknown;

function pickHeader(value: string | string[] | undefined): string | undefined {
	return Array.isArray(value) ? value[0] : value;
}

// Serialized once on first use. Bundled by build-runtime (mirrors deco-blocks.json)
// so it ships with the server build regardless of `.deco/` output tracing. A missing
// vendored file (store never generated a meta) disables the route rather than throwing.
let metaJsonCache: string | null | undefined;
function metaJson(): string | null {
	if (metaJsonCache === undefined) {
		try {
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			metaJsonCache = JSON.stringify(require('./vendor/deco-meta.json'));
		} catch {
			metaJsonCache = null;
		}
	}
	return metaJsonCache ?? null;
}

/**
 * Install the `handleRequestImpl` monkey-patch. Idempotent, best-effort.
 */
export function patchNextForLiveMeta(): void {
	const globalState = globalThis as typeof globalThis & Record<PropertyKey, unknown>;
	if (globalState[PATCH_KEY]) return;

	try {
		const mod = nodeRequire(BASE_SERVER) as { default?: { prototype?: Record<PropertyKey, unknown> } };
		const proto = mod?.default?.prototype;
		if (!proto) {
			console.warn('[deco-cms] Next base-server prototype not found; /live/_meta disabled');
			return;
		}
		const orig = proto.handleRequestImpl as HandleRequest | undefined;
		if (typeof orig !== 'function') {
			console.warn('[deco-cms] base-server.handleRequestImpl not found; /live/_meta disabled');
			return;
		}

		const wrapped: HandleRequest = function (req, res, parsedUrl) {
			try {
				if (isLiveMetaPath(req?.url)) {
					const meta = metaJson();
					if (meta !== null) {
						const raw = (res?.originalResponse ?? res) as NodeResLike;
						if (!raw.headersSent && !raw.writableEnded) {
							const { status, headers, body } = buildLiveMetaResponse(
								req?.method ?? 'GET',
								pickHeader(req?.headers?.origin),
								meta,
							);
							raw.statusCode = status;
							for (const [name, value] of Object.entries(headers)) raw.setHeader(name, value);
							raw.end(body);
						}
						return Promise.resolve();
					}
				}
			} catch {
				// Any failure → behave exactly like vanilla Next (fall through below).
			}
			return orig.call(this, req, res, parsedUrl);
		};

		proto.handleRequestImpl = wrapped;
		globalState[PATCH_KEY] = true;
		console.log('[deco-cms] patched Next handleRequestImpl to serve /live/_meta');
	} catch (error) {
		console.warn('[deco-cms] could not patch Next for /live/_meta:', error);
	}
}
