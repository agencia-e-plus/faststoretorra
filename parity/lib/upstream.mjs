/**
 * Server-side upstream record/replay proxy.
 *
 * The parity Node shim (parity/runtime/node-shim.cjs) rewrites every outbound
 * fetch from the Next.js server and from `faststore build` to
 *   http://127.0.0.1:<port>/__upstream?u=<original url>
 * In "record" mode the request is forwarded to the real upstream and the
 * response stored; in "replay" mode the stored response is served and the
 * real upstream is never contacted.
 *
 * Responses are keyed by `${method} ${url} ${sha1(body)}` and grouped by the
 * harness case that was running when they were recorded, in arrival order, so
 * stateful sequences (cart query -> add line -> cart query) replay correctly.
 * A key never seen for the current case falls back to the first recording of
 * that key from any case (the worker's in-memory caches can move a call to a
 * different case when only a subset of cases runs).
 *
 * Storage (v2): `upstream.json` is a small index; response bodies are
 * content-addressed gzip files in `upstream.bodies/<sha1>`, written as they arrive
 * and shared by identical responses. A single JSON with base64 bodies blew
 * past V8's maximum string length on this site (hundreds of MB of repeated
 * catalog/search payloads across ~140 cases).
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import zlib from 'node:zlib';

// set-cookie must round-trip: VTEX checkout ties an orderForm to its
// CheckoutOrderFormOwnership cookie, and without it every ValidateCart call
// gets a fresh orderForm and the client re-validates forever.
const KEEP_HEADERS = ['content-type', 'location', 'cache-control', 'set-cookie'];

/**
 * Recordings are never committed (parity/baseline is gitignored), and the
 * store reads its anonymous VTEX cookies back: `vtex_segment` carries the
 * sales channel / country that every Intelligent Search call adds to its
 * query, and the checkout cookies tie the orderForm to the browser. Replacing
 * their values (as the faststore-fila harness does) makes the replayed site
 * ask for different URLs than the recorded one. So values are kept, except
 * for authentication cookies, which an anonymous run should never receive
 * and which are blanked if one ever shows up.
 */
const AUTH_COOKIE = /^(VtexIdclientAutCookie|vtex-impersonated|.*auth.*)$/i;
function sanitizeEntry(entry) {
	const sc = entry.headers['set-cookie'];
	if (!sc) return entry;
	const scrub = (c) =>
		c.replace(/^([^=;]+)=([^;]*)/, (m, name) => (AUTH_COOKIE.test(name.trim()) ? `${name}=parity-redacted` : m));
	return { ...entry, headers: { ...entry.headers, 'set-cookie': sc.map(scrub) } };
}

function keyOf(method, url, body) {
	const h = createHash('sha1')
		.update(body ?? Buffer.alloc(0))
		.digest('hex')
		.slice(0, 16);
	return `${method} ${url} ${h}`;
}

export async function startUpstream({
	port,
	mode,
	storePath,
	passthroughOnMiss = false,
	forbid = [],
	stable = [],
	log = () => {},
}) {
	// pages.json `upstream.stable`: URL regexes of pure catalog/search reads.
	// The live catalog moves while a record runs (a product count changes
	// between two identical calls), and the order in which a page fires
	// identical concurrent reads is a race, so a stable key always replays the
	// case's FIRST recording of it instead of the n-th.
	const stableRes = stable.map((r) => new RegExp(r));
	// pages.json `upstream.forbid`: URL regexes the site must never call (the
	// VTEX Content Platform / legacy CMS APIs: content comes from the local
	// decofile through the client-cp patch). A hit is answered 599, never
	// forwarded or recorded, and listed in `violations` (record and compare fail on it).
	const forbidRes = forbid.map((r) => new RegExp(r));
	const violations = [];
	/** @type {{version:number, entries: Record<string, Array<{case:string,status:number,headers:Record<string,string|string[]>,body:string}>>}} */
	let store = { version: 2, entries: {} };
	const bodiesDir = storePath.replace(/\.json$/, '') + '.bodies';
	if (mode === 'replay') {
		store = JSON.parse(fs.readFileSync(storePath, 'utf8'));
		if (store.version !== 2) throw new Error(`${storePath}: unsupported store version ${store.version}; re-record`);
	} else {
		fs.rmSync(bodiesDir, { recursive: true, force: true });
		fs.mkdirSync(bodiesDir, { recursive: true });
	}
	let storedBytes = 0;
	const putBody = (buf) => {
		const sha = createHash('sha1').update(buf).digest('hex');
		const file = `${bodiesDir}/${sha}`;
		if (!fs.existsSync(file)) {
			const gz = zlib.gzipSync(buf);
			fs.writeFileSync(file, gz);
			storedBytes += gz.length;
		}
		return sha;
	};
	const getBody = (entry) => (entry.buf ? entry.buf : zlib.gunzipSync(fs.readFileSync(`${bodiesDir}/${entry.body}`)));
	let currentCase = 'boot';
	const counters = new Map();
	const misses = [];
	const fuzzy = [];
	const served = [];
	const inflight = new Set();

	function pick(key) {
		const list = store.entries[key];
		if (!list || list.length === 0) return null;
		const mine = list.filter((e) => e.case === currentCase);
		if (mine.length === 0) return list[0];
		if (key.startsWith('GET ') && stableRes.some((re) => re.test(key.slice(4)))) return mine[0];
		const ck = `${currentCase}\u0000${key}`;
		const n = counters.get(ck) ?? 0;
		counters.set(ck, n + 1);
		return mine[Math.min(n, mine.length - 1)];
	}

	/**
	 * Miss fallback: FastStore's client fires session/search calls whose query
	 * string carries the page URL *as it is at that instant*, and the URL is
	 * rewritten (sort/page/fuzzy/operator params added) while those calls are in
	 * flight, so the exact URL varies run to run. On a miss, serve the recording
	 * with the same method, origin+path and body that shares the most query
	 * params, preferring the current case; ties break on the sorted key, so the
	 * choice is a pure function of the request. Listed as `fuzzy` (not a miss).
	 */
	function nearest(method, url, body) {
		let u;
		try {
			u = new URL(url);
		} catch {
			return null;
		}
		const bodyHash = keyOf(method, '', body).split(' ').pop();
		const want = new Set([...u.searchParams].map(([k, v]) => `${k}=${v}`));
		let best = null;
		for (const k of Object.keys(store.entries).sort()) {
			const [m, ku, h] = k.split(' ');
			if (m !== method || h !== bodyHash) continue;
			let cu;
			try {
				cu = new URL(ku);
			} catch {
				continue;
			}
			if (cu.origin + cu.pathname !== u.origin + u.pathname) continue;
			const list = store.entries[k];
			const mine = list.filter((e) => e.case === currentCase);
			const shared = [...cu.searchParams].filter(([a, b]) => want.has(`${a}=${b}`)).length;
			const score =
				(mine.length ? 1_000_000 : 0) + shared * 1000 - Math.abs(cu.searchParams.size - u.searchParams.size);
			if (!best || score > best.score) best = { score, key: k, entry: (mine.length ? mine : list)[0] };
		}
		return best;
	}

	async function forward(method, url, headers, body) {
		const h = {};
		// The Node shim forwards the caller's redirect mode: "follow" is resolved
		// here (so the redirect target is recorded too, never fetched live by the
		// site), "manual" returns the 3xx with its location.
		const redirect = headers['x-parity-redirect'] === 'follow' ? 'follow' : 'manual';
		for (const [k, v] of Object.entries(headers)) {
			if (
				[
					'host',
					'connection',
					'content-length',
					'accept-encoding',
					'cf-connecting-ip',
					'x-forwarded-for',
					'x-parity-redirect',
				].includes(k)
			)
				continue;
			h[k] = Array.isArray(v) ? v.join(', ') : v;
		}
		const res = await fetch(url, {
			method,
			headers: h,
			body: ['GET', 'HEAD'].includes(method) ? undefined : body,
			redirect,
		});
		const buf = Buffer.from(await res.arrayBuffer());
		const outHeaders = {};
		for (const k of KEEP_HEADERS) {
			if (k === 'set-cookie') {
				// VTEX scopes its cookies to `domain=<account>.vtexcommercestable.com.br; secure`.
				// FastStore's API forwards them verbatim, so on http://127.0.0.1 Chromium
				// rejects them, the orderForm-ownership cookie never comes back, and
				// every ValidateCart returns a fresh orderForm: the client re-validates
				// forever (observed without the harness too). Dropping Domain/Secure
				// binds them to the site host, like a same-domain deployment.
				const sc = (res.headers.getSetCookie?.() ?? []).map((c) =>
					c
						.replace(/;\s*domain=[^;]*/gi, '')
						.replace(/;\s*secure(?=;|$)/gi, '')
						.replace(/samesite=none/gi, 'samesite=lax'),
				);
				if (sc.length) outHeaders[k] = sc;
			} else {
				const v = res.headers.get(k);
				if (v != null) outHeaders[k] = v;
			}
		}
		return { status: res.status, headers: outHeaders, buf };
	}

	const server = http.createServer(async (req, res) => {
		try {
			const u = new URL(req.url, 'http://x');
			if (u.pathname !== '/__upstream') {
				res.writeHead(404).end('parity upstream: unknown path');
				return;
			}
			const target = u.searchParams.get('u');
			const chunks = [];
			for await (const c of req) chunks.push(c);
			const body = Buffer.concat(chunks);
			const key = keyOf(req.method, target, body);
			if (forbidRes.some((re) => re.test(target))) {
				violations.push({ case: currentCase, key });
				log(`[upstream] FORBIDDEN ${currentCase} ${key}`);
				res.writeHead(599, { 'content-type': 'text/plain', 'x-parity-forbidden': '1' }).end(
					'parity upstream: forbidden',
				);
				return;
			}
			let entry;
			if (mode === 'record') {
				const pending = forward(req.method, target, req.headers, body);
				inflight.add(pending);
				try {
					entry = await pending;
				} finally {
					inflight.delete(pending);
				}
				if (body.length) {
					// Request bodies are kept too (by the body hash in the key), so a
					// replay miss can be diffed against what was recorded.
					const reqFile = `${bodiesDir}/req-${key.split(' ').pop()}`;
					if (!fs.existsSync(reqFile)) fs.writeFileSync(reqFile, zlib.gzipSync(body));
				}
				const { buf, ...meta } = entry;
				(store.entries[key] ??= []).push({ case: currentCase, ...sanitizeEntry(meta), body: putBody(buf) });
			} else {
				entry = pick(key);
				if (!entry) {
					const near = nearest(req.method, target, body);
					if (near) {
						fuzzy.push({ case: currentCase, key, used: near.key });
						entry = near.entry;
					}
				}
				if (!entry) {
					misses.push({
						case: currentCase,
						key,
						...(body.length ? { body: body.toString('utf8').slice(0, 4000) } : {}),
					});
					log(`[upstream] MISS ${currentCase} ${key}`);
					if (passthroughOnMiss) entry = await forward(req.method, target, req.headers, body);
					else {
						res.writeHead(599, { 'content-type': 'text/plain', 'x-parity-miss': '1' }).end(
							'parity upstream: no recording',
						);
						return;
					}
				}
			}
			served.push({ case: currentCase, key, status: entry.status });
			const headers = { ...entry.headers };
			res.writeHead(entry.status, headers);
			res.end(getBody(entry));
		} catch (err) {
			log(`[upstream] error ${err?.stack || err}`);
			res.writeHead(502, { 'content-type': 'text/plain' }).end(String(err));
		}
	});
	await new Promise((resolve, reject) => {
		server.once('error', reject);
		server.listen(port, '127.0.0.1', resolve);
	});

	return {
		url: `http://127.0.0.1:${port}`,
		setCase(id) {
			currentCase = id;
		},
		misses,
		fuzzy,
		violations,
		served,
		/** Wait for recordings still in flight (a slow upstream call can outlive the last case). */
		async drain(timeoutMs = 30_000) {
			const deadline = Date.now() + timeoutMs;
			while (inflight.size && Date.now() < deadline)
				await Promise.race([...inflight, new Promise((r) => setTimeout(r, 250))]).catch(() => {});
		},
		save() {
			if (mode !== 'record') return;
			const sorted = {};
			for (const k of Object.keys(store.entries).sort()) sorted[k] = store.entries[k];
			fs.writeFileSync(storePath, JSON.stringify({ version: 2, entries: sorted }, null, 1) + '\n');
			const n = Object.values(sorted).reduce((a, l) => a + l.length, 0);
			log(
				`[upstream] saved ${n} recordings, ${(storedBytes / 1e6).toFixed(1)} MB of unique gzipped bodies in ${bodiesDir}`,
			);
		},
		close: () => new Promise((r) => server.close(() => r())),
	};
}
