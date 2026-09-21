// Every server-side VTEX fetch in this app used bare `fetch()` with no timeout. A
// single slow/unreachable upstream would then block the SSR render (or a BFF
// resolver) until the VTEX edge (Envoy) cut the whole request at ~21s and returned
// a 502 for the ENTIRE page. This helper bounds each request so a stalled upstream
// fails fast and in isolation — the caller degrades just its own section instead of
// taking the page down. Tune with `VTEX_FETCH_TIMEOUT_MS`; the default sits well
// under the edge's 21s so a stall never surfaces as a site-wide 502.
const DEFAULT_TIMEOUT_MS = Number(process.env.VTEX_FETCH_TIMEOUT_MS) || 8000;

/** Thrown when a request is aborted by the timeout (distinct from a network error). */
export class FetchTimeoutError extends Error {
	constructor(
		readonly url: string,
		readonly timeoutMs: number,
	) {
		super(`Request to ${url} timed out after ${timeoutMs}ms`);
		this.name = 'FetchTimeoutError';
	}
}

/**
 * `fetch` with a hard timeout via `AbortSignal.timeout` (Node ≥18.17 / the app's
 * Node 24). Callers pass no `signal` today, so we own it here; a `TimeoutError`
 * DOMException is normalised to `FetchTimeoutError` so callers can tell a timeout
 * apart from a genuine transport failure.
 */
export async function fetchWithTimeout(
	input: string | URL | Request,
	init?: RequestInit,
	timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
	try {
		return await fetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
	} catch (error) {
		if (error instanceof DOMException && error.name === 'TimeoutError') {
			throw new FetchTimeoutError(String(input), timeoutMs);
		}
		throw error;
	}
}
