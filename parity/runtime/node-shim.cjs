/**
 * Parity preload for the store's Node processes: the build steps
 * (`patch-package`, `scripts/deco/build-runtime.ts`, `faststore build` and the
 * `next build` it spawns, with its static-generation workers) and
 * `next start .faststore`. Loaded through NODE_OPTIONS="--require <this file>"
 * by parity/lib/server.mjs, so it runs before Next patches `globalThis.fetch`
 * and before @faststore/api or isomorphic-unfetch capture it.
 *
 *   PARITY_UPSTREAM  every non-local server-side request is rewritten to
 *                    <PARITY_UPSTREAM>/__upstream?u=<original url>
 *                    (parity/lib/upstream.mjs records or replays it):
 *                    - global fetch() (VTEX IS / Catalog / Checkout / Sessions
 *                      through @faststore/api, the store's own http-clients);
 *                    - http.request / https.request (Next's external
 *                      rewrites, e.g. /sitemap.xml -> the legacy origin, go
 *                      through http-proxy, not fetch; anything else on the
 *                      Node http stack);
 *                    - axios is switched to its fetch adapter (it is how
 *                      @vtex/client-cp talks to the Content Platform; the
 *                      store patches that client, and the proxy forbids the
 *                      Content Platform paths outright).
 *   PARITY_NOW       freezes Date (new Date(), Date.now()) to this instant.
 *                    Build and runtime share it, so a page prerendered at
 *                    build time is never stale at runtime.
 *   PARITY_SEED      seeds Math.random (mulberry32).
 *
 * A port can preload this same file to replay the same upstream data.
 */
'use strict';

const upstream = process.env.PARITY_UPSTREAM;
const now = process.env.PARITY_NOW;
const seed = process.env.PARITY_SEED;

if (now) {
	const fixed = new Date(now).getTime();
	const RealDate = Date;
	class FrozenDate extends RealDate {
		constructor(...args) {
			if (args.length === 0) super(fixed);
			else super(...args);
		}
		static now() {
			return fixed;
		}
	}
	FrozenDate.parse = RealDate.parse;
	FrozenDate.UTC = RealDate.UTC;
	globalThis.Date = FrozenDate;
}

if (seed) {
	let a = Number(seed) >>> 0;
	Math.random = function parityRandom() {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|::1|0\.0\.0\.0)$/;

if (upstream && typeof globalThis.fetch === 'function') {
	const realFetch = globalThis.fetch;
	const parityFetch = async function parityFetch(input, init) {
		const req = new Request(input, init);
		const u = new URL(req.url);
		if (!/^https?:$/.test(u.protocol) || LOCAL.test(u.hostname)) return realFetch(input, init);
		const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.from(await req.arrayBuffer());
		const headers = new Headers(req.headers);
		headers.set('x-parity-redirect', req.redirect);
		return realFetch(`${upstream}/__upstream?u=${encodeURIComponent(req.url)}`, {
			method: req.method,
			headers,
			body,
			redirect: 'manual',
			signal: init?.signal ?? undefined,
		});
	};
	globalThis.fetch = parityFetch;
}

if (upstream) {
	const http = require('http');
	const https = require('https');
	const up = new URL(upstream);
	// Normalizes the (url?, options?, callback?) overloads of http(s).request
	// into a target URL plus options, and re-points non-local targets at the
	// proxy over plain http. Redirects are never followed by http.request, so
	// the proxy is told "manual".
	const wrap = (mod, defaultProtocol) => {
		const realRequest = mod.request;
		const rewrite = function parityRequest(...args) {
			let url = null;
			let options = {};
			if (typeof args[0] === 'string' || args[0] instanceof URL) {
				url = new URL(String(args[0]));
				if (args[1] && typeof args[1] === 'object') options = { ...args[1] };
			} else if (args[0] && typeof args[0] === 'object') {
				options = { ...args[0] };
			}
			const cb = args.find((a) => typeof a === 'function');
			const protocol = url?.protocol ?? options.protocol ?? defaultProtocol;
			const hostname = (url?.hostname ?? options.hostname ?? options.host ?? 'localhost').replace(/:\d+$/, '');
			if (LOCAL.test(hostname) || options.socketPath) return realRequest.apply(mod, args);
			const port = url?.port || options.port;
			const p = url ? url.pathname + url.search : (options.path ?? '/');
			const target = `${protocol}//${hostname}${port && !['80', '443'].includes(String(port)) ? `:${port}` : ''}${p}`;
			const headers = { ...(options.headers ?? {}) };
			for (const k of Object.keys(headers)) if (k.toLowerCase() === 'host') delete headers[k];
			headers['x-parity-redirect'] = 'manual';
			const out = {
				method: options.method ?? 'GET',
				headers,
				protocol: 'http:',
				hostname: up.hostname,
				port: up.port,
				path: `/__upstream?u=${encodeURIComponent(target)}`,
				timeout: options.timeout,
				signal: options.signal,
			};
			return cb ? http.request(out, cb) : http.request(out);
		};
		mod.request = rewrite;
		mod.get = function parityGet(...args) {
			const req = rewrite(...args);
			req.end();
			return req;
		};
	};
	// https first: wrap(http) replaces http.request, which the https wrapper
	// must call unwrapped (realRequest of http is captured inside wrap(http)).
	const realHttpRequest = http.request;
	wrap(https, 'https:');
	wrap(http, 'http:');
	// The rewritten request itself must not be rewritten again.
	const httpRewrite = http.request;
	http.request = function (...args) {
		const o = args[0];
		if (
			o &&
			typeof o === 'object' &&
			!(o instanceof URL) &&
			o.hostname === up.hostname &&
			String(o.port) === String(up.port)
		)
			return realHttpRequest.apply(http, args);
		return httpRewrite.apply(http, args);
	};

	const Module = require('module');
	const realLoad = Module._load;
	const patched = new WeakSet();
	Module._load = function parityLoad(request) {
		const mod = realLoad.apply(this, arguments);
		if (request === 'axios' && mod && !patched.has(mod)) {
			const axios = mod.default ?? mod;
			if (axios?.defaults) {
				axios.defaults.adapter = 'fetch';
				patched.add(mod);
			}
		}
		return mod;
	};
}
