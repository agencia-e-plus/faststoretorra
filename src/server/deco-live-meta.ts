/**
 * `/live/_meta` — the deco meta manifest, served with CORS.
 *
 * The Deco Studio (studio.decocms.com) reads a site's block/section schemas from
 * the classic deco runtime route `/live/_meta`. This store is FastStore/Next, not
 * the Deno deco runtime, so that route never existed: a request 404s, and a 404
 * carries no `Access-Control-Allow-Origin`, which the browser surfaces to the
 * Studio as a CORS error. This module produces the response the Studio expects —
 * the generated meta manifest (`.deco/meta.gen.json`, vendored to
 * `vendor/deco-meta.json`) plus permissive CORS — mirroring what the deco runtime
 * serves publicly. The framework wiring (patching Next's request handler, since
 * the FastStore CLI forbids middleware / `/api` routes) lives in
 * deco-live-meta-patch.ts; everything here is pure and framework-agnostic.
 */

export const LIVE_META_PATH = '/live/_meta';

/** deco Studio + dev origins we reflect back (so a credentialed fetch is admitted too). */
const STUDIO_ORIGIN_SUFFIX = '.decocms.com';

/**
 * Whether an `Origin` header is a deco Studio (or localhost dev) origin. Reflected
 * origins get `Access-Control-Allow-Credentials`; everything else gets `*` (the
 * manifest is public schema data, the same posture the deco runtime takes).
 */
export function isStudioOrigin(origin: string | null | undefined): boolean {
	if (!origin) return false;
	let host: string;
	try {
		host = new URL(origin).hostname.toLowerCase();
	} catch {
		return false;
	}
	return (
		host === 'decocms.com' ||
		host.endsWith(STUDIO_ORIGIN_SUFFIX) ||
		host === 'localhost' ||
		host === '127.0.0.1' ||
		host.endsWith('.localhost')
	);
}

/** CORS headers for a request `Origin`: reflect+credentials for the Studio, `*` otherwise. */
export function corsHeaders(origin: string | null | undefined): Record<string, string> {
	const base: Record<string, string> = {
		'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
		'Access-Control-Allow-Headers': '*',
		'Access-Control-Max-Age': '86400',
	};
	if (isStudioOrigin(origin)) {
		return {
			...base,
			'Access-Control-Allow-Origin': origin!,
			'Access-Control-Allow-Credentials': 'true',
			Vary: 'Origin',
		};
	}
	return { ...base, 'Access-Control-Allow-Origin': '*' };
}

/** Match a request URL (path, or path + query) against the `/live/_meta` route. */
export function isLiveMetaPath(url: string | null | undefined): boolean {
	if (!url) return false;
	const path = url.split('?', 1)[0].replace(/\/+$/, '');
	return path === LIVE_META_PATH;
}

export type LiveMetaResponse = { status: number; headers: Record<string, string>; body: string };

/**
 * Build the `/live/_meta` response: preflight for `OPTIONS`, the manifest for
 * `GET`, an empty body for `HEAD`, `405` for anything else. `metaJson` is the
 * already-serialized manifest.
 */
export function buildLiveMetaResponse(
	method: string,
	origin: string | null | undefined,
	metaJson: string,
): LiveMetaResponse {
	const cors = corsHeaders(origin);
	const m = (method || 'GET').toUpperCase();
	if (m === 'OPTIONS') return { status: 204, headers: cors, body: '' };
	if (m === 'GET' || m === 'HEAD') {
		return {
			status: 200,
			headers: {
				...cors,
				'Content-Type': 'application/json; charset=utf-8',
				// The manifest only changes on deploy; a short cache with SWR keeps the
				// Studio fast without serving a stale schema for long after a release.
				'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
			},
			body: m === 'HEAD' ? '' : metaJson,
		};
	}
	return { status: 405, headers: { ...cors, Allow: 'GET, HEAD, OPTIONS' }, body: '' };
}
