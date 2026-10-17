/**
 * Runs one harness case (page, flow or text) in Playwright and returns the
 * artifacts: screenshots (PNG buffers) and a JSON snapshot.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DETERMINISM = fs.readFileSync(path.join(here, 'determinism.js'), 'utf8');

const VOLATILE_HEADERS_DEFAULT = [
	'date',
	'connection',
	'keep-alive',
	'transfer-encoding',
	'content-length',
	'x-request-id',
	'x-trace-id',
	'server-timing',
	'age',
	'etag',
	'report-to',
	'nel',
	'cf-ray',
	'x-cache',
	'x-cache-reason',
	'set-cookie',
];

/** Playwright-style URL glob (`**` any chars, `*` any but "/") -> RegExp. */
export function globToRegExp(glob) {
	let re = '';
	for (let i = 0; i < glob.length; i++) {
		const c = glob[i];
		if (c === '*' && glob[i + 1] === '*') {
			re += '.*';
			i++;
			if (glob[i + 1] === '/') {
				re += '/?';
				i++;
			}
		} else if (c === '*') re += '[^/]*';
		else re += escapeRe(c);
	}
	return new RegExp(`^${re}$`);
}

function escapeRe(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const MASKED_HEADERS = new Set(['x-cache-version']);

// Set from pages.json `maskHeaders` (process metrics such as the health
// probes' x-fila-pid / x-fila-rss-mb: presence is the contract, not the value).
let MASKED_RUNTIME = new Set();
export function setMaskedHeaders(list) {
	MASKED_RUNTIME = new Set((list ?? []).map((h) => h.toLowerCase()));
}

export function headerSnapshot(headers, ignore) {
	const skip = new Set([...VOLATILE_HEADERS_DEFAULT, ...(ignore ?? [])].map((h) => h.toLowerCase()));
	const out = {};
	for (const k of Object.keys(headers)
		.map((h) => h.toLowerCase())
		.sort()) {
		if (skip.has(k)) continue;
		// Per-build / per-process values: presence is asserted, value masked.
		out[k] = MASKED_HEADERS.has(k) ? '<build-id>' : MASKED_RUNTIME.has(k) ? '<runtime>' : headers[k];
	}
	const sc = headers['set-cookie'];
	if (sc)
		out['set-cookie(names)'] = sc
			.split('\n')
			.map((c) => c.split('=')[0].trim())
			.sort();
	return out;
}

/** Extract SEO-relevant <head> data + JSON-LD from an HTML string (runs in page). */
function extractSeoInPage(html) {
	const doc = html == null ? document : new DOMParser().parseFromString(html, 'text/html');
	const KEEP_LINK = new Set([
		'canonical',
		'alternate',
		'icon',
		'shortcut icon',
		'apple-touch-icon',
		'manifest',
		'prev',
		'next',
		'preconnect',
		'dns-prefetch',
	]);
	const head = {
		lang: doc.documentElement.getAttribute('lang'),
		dataTheme: doc.documentElement.getAttribute('data-theme'),
		title: doc.title,
		meta: [...doc.querySelectorAll('meta')]
			.map((m) => {
				const o = {};
				for (const a of ['charset', 'name', 'property', 'http-equiv', 'itemprop', 'content'])
					if (m.hasAttribute(a)) o[a] = m.getAttribute(a);
				return o;
			})
			.filter((o) => Object.keys(o).length),
		links: [...doc.querySelectorAll('link[rel]')]
			.filter((l) => KEEP_LINK.has(l.getAttribute('rel').toLowerCase()))
			.map((l) => {
				const o = { rel: l.getAttribute('rel'), href: l.getAttribute('href') };
				for (const a of ['hreflang', 'type', 'sizes', 'media', 'crossorigin'])
					if (l.hasAttribute(a)) o[a] = l.getAttribute(a);
				return o;
			}),
	};
	const jsonLd = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
		try {
			return JSON.parse(s.textContent);
		} catch {
			return { __unparseable: s.textContent };
		}
	});
	// Third-party scripts in the document (CMS-injected tags such as the
	// CodePlayer section's): whether the tag is there is the contract, even
	// when its host is blocked and the request never completes. Same-origin
	// scripts are left out (build-hashed Next chunks).
	const scripts = [
		...new Set(
			[...doc.querySelectorAll('script[src]')]
				.map((s) => s.getAttribute('src'))
				.filter((src) => /^(https?:)?\/\//.test(src) && !src.startsWith(location.origin))
				.map((src) => {
					const u = new URL(src, location.href);
					return u.host + u.pathname;
				}),
		),
	].sort();
	// Same-origin iframes only (the CMS Iframe section); third-party widgets'
	// own iframes come and go with their scripts.
	const iframes = [...doc.querySelectorAll('iframe[src]')]
		.filter((f) => /^\/(?!\/)/.test(f.getAttribute('src')) || f.getAttribute('src').startsWith(location.origin))
		.map((f) => ({
			src: f.getAttribute('src'),
			title: f.getAttribute('title'),
		}));
	return { head, jsonLd, scripts, ...(iframes.length ? { iframes } : {}) };
}

/** Stand-in for the lilstts SDK (window.stonks): records calls instead of sending beacons. */
const ANALYTICS_STUB = `(() => {
  const rec = (e) => { try { window.__parityAnalytics(e); } catch {} };
  const sorted = (o) => o && typeof o === "object" ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]])) : o;
  window.stonks = {
    view: (props) => rec({ type: "view", path: location.pathname + location.search, props: sorted(props) }),
    event: (name, props) => rec({ type: "event", name, path: location.pathname + location.search, props: sorted(props) }),
  };
})();`;

/**
 * Analytics calls -> snapshot. Pageviews keep their order (one per load / SPA
 * navigation). Events are compared as a sorted, de-duplicated set: view-type
 * events fire from IntersectionObservers, so their count and order depend on
 * scroll timing, while *which* events fire with *which* payloads is the contract.
 */
function analyticsSnapshot(calls) {
	const views = calls.filter((c) => c.type === 'view').map((c) => ({ path: c.path, props: c.props }));
	const events = [
		...new Set(
			calls
				.filter((c) => c.type === 'event')
				.map((c) => JSON.stringify({ name: c.name, path: c.path, props: c.props })),
		),
	]
		.sort()
		.map((s) => JSON.parse(s));
	return { views, events };
}

/**
 * pages.json `domIgnoreMeta`: <meta name=...> entries dropped from the
 * hydrated-DOM snapshot only (the SSR snapshot keeps them), for tags the
 * site itself rewrites at a timing-dependent moment.
 */
function dropDomMeta(dom, names) {
	if (!dom || !names?.length) return dom;
	const drop = new Set(names);
	return { ...dom, head: { ...dom.head, meta: dom.head.meta.filter((m) => !drop.has(m.name)) } };
}

function normalize(value, origin) {
	const s = JSON.stringify(value);
	return JSON.parse(s.split(origin).join('{origin}').split(encodeURIComponent(origin)).join('{origin}'));
}

/**
 * Network-quiet tracker. Playwright's "networkidle" counts a request as in
 * flight until its body is consumed; this site's wishlist invoke returns 404s
 * whose bodies the client never reads, so networkidle would never fire. Here a
 * request is done once its response headers arrive (or it fails).
 */
function trackNetwork(page, stuckMs = 10_000) {
	// request -> start time. A request in flight longer than stuckMs is treated
	// as abandoned: when a top-level navigation is aborted (externalNavigations),
	// Chromium drops the stylesheet requests Next.js had started for the route
	// change without Playwright ever emitting a response or requestfailed event.
	const inflight = new Map();
	let lastChange = Date.now();
	const add = (r) => {
		inflight.set(r, Date.now());
		lastChange = Date.now();
	};
	const del = (r) => {
		if (inflight.delete(r)) lastChange = Date.now();
	};
	const live = () => {
		const now = Date.now();
		for (const [r, t] of inflight)
			if (now - t > stuckMs) {
				inflight.delete(r);
				lastChange = now;
			}
		return inflight.size;
	};
	page.on('request', add);
	page.on('response', (res) => del(res.request()));
	page.on('requestfinished', del);
	page.on('requestfailed', del);
	page.__parityQuiet = async (timeout = 30_000, quietMs = 600) => {
		const deadline = Date.now() + timeout;
		while (Date.now() < deadline) {
			if (live() === 0 && Date.now() - lastChange >= quietMs) return true;
			await new Promise((r) => setTimeout(r, 50));
		}
		if (process.env.PARITY_DEBUG)
			console.log(
				`    quiet timeout, in flight: ${[...inflight.keys()].map((r) => r.url().slice(0, 100)).join(', ')}`,
			);
		return false;
	};
}

// pages.json `skeletonSelector`: client-fetched placeholders settle() waits on.
let SKELETONS = '.animate-pulse';
export function setSkeletonSelector(sel) {
	if (sel) SKELETONS = sel;
}
// pages.json `minSettleMs`: settle() never finishes earlier than this after
// the last navigation (CMS-injected scripts start on a fixed delay after load).
let MIN_SETTLE_MS = 0;
export function setMinSettleMs(ms) {
	MIN_SETTLE_MS = Number(ms) || 0;
}
// pages.json `settleWaitFor`: settle() waits
// (bounded) until `count` elements match: the global CodePlayer section injects
// its scripts on a timer that restarts on every re-render of the section, so
// a fixed delay after load is not enough.
// A list of conditions, each { selector, count, filled?, timeoutMs }: `filled`
// counts only visible elements that already have children (a third-party
// widget rendered into its placeholder).
let SETTLE_WAIT = null;
export function setSettleWaitFor(list) {
	SETTLE_WAIT = Array.isArray(list) ? list.filter((c) => c?.selector) : null;
}

async function settle(page, opts = {}) {
	const idle = async (timeout = 30_000) => {
		await page.__parityQuiet(timeout, opts.quietMs ?? 600);
	};
	const since = Date.now() - (page.__parityNavAt ?? 0);
	if (since < MIN_SETTLE_MS) await page.waitForTimeout(MIN_SETTLE_MS - since);
	for (const cond of SETTLE_WAIT ?? []) {
		await page
			.waitForFunction(
				({ selector, count, filled }) =>
					[...document.querySelectorAll(selector)].filter((el) => {
						if (!filled) return true;
						const r = el.getBoundingClientRect();
						return el.childElementCount > 0 && r.width > 0 && r.height > 0;
					}).length >= count,
				{ selector: cond.selector, count: cond.count ?? 1, filled: !!cond.filled },
				{ timeout: cond.timeoutMs ?? 20_000, polling: 100 },
			)
			.catch(() => {});
	}
	await idle();
	if (opts.scroll !== false) {
		// Walk the page so IntersectionObserver-deferred sections and lazy images
		// load; repeat while deferred content keeps growing the page.
		const step = Math.floor((page.viewportSize()?.height ?? 800) * 0.8);
		let lastH = -1;
		for (let round = 0; round < 6; round++) {
			const h0 = await page.evaluate(() => document.documentElement.scrollHeight);
			if (h0 === lastH) break;
			for (let y = 0; y <= h0; y += step) {
				await page.evaluate((yy) => window.scrollTo(0, yy), y);
				await page.waitForTimeout(120);
			}
			await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
			await idle(30_000);
			lastH = h0;
		}
		await page.evaluate(() => window.scrollTo(0, 0));
		// Scroll-driven chrome (the header turns transparent over the hero only
		// at the very top) reacts to throttled scroll handlers: nudge one more
		// scroll event at the top and give it time before anything is shot.
		await page.waitForTimeout(400);
		await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
		await page.waitForTimeout(600);
	}
	if (opts.revealSections) {
		// FastStore renders a section below the fold only once its
		// ViewportObserver placeholder (an empty 823 px div carrying
		// data-store-section-name) intersects the viewport. On a `scroll: false`
		// capture nothing scrolls it into view, and whether the full-page shot's
		// own window resize reveals it before the pixels are taken is a race:
		// the same build was shot with and without the 823 px blank. Bring each
		// pending placeholder into view, so every section renders (or renders
		// nothing) before the shot, then return to the top.
		for (let round = 0; round < 8; round++) {
			const pending = await page.evaluate(() => document.querySelectorAll('[data-store-section-name]').length);
			if (!pending) break;
			await page.evaluate(() =>
				document.querySelector('[data-store-section-name]')?.scrollIntoView({ block: 'center' }),
			);
			await page.waitForTimeout(300);
			await idle();
		}
		await page.evaluate(() => window.scrollTo(0, 0));
		await page.waitForTimeout(400);
		await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
		await page.waitForTimeout(600);
	}
	await idle();
	// Client-fetched placeholders (Tailwind `animate-pulse` skeletons, e.g. a
	// product card's "similars" row while its reveal-triggered query is in
	// flight) must have resolved. On a loaded machine the IntersectionObserver
	// callback, and so the request, can start after the network already looked
	// quiet, and a skeleton with animations disabled is visually stable, so the
	// frame-equality check below would accept it. Skeletons that are never
	// revealed (cards below the fold of a `scroll: false` capture) stay: the
	// wait ends once the count has not changed for 5 s of network quiet, and
	// after 30 s at most.
	{
		const deadline = Date.now() + 30_000;
		let last = -1;
		let since = Date.now();
		while (Date.now() < deadline) {
			const pending = await page.evaluate(
				(sel) =>
					[...document.querySelectorAll(sel)].filter((el) => {
						const r = el.getBoundingClientRect();
						return r.width > 0 && r.height > 0;
					}).length,
				SKELETONS,
			);
			if (!pending) break;
			if (pending !== last) {
				last = pending;
				since = Date.now();
			} else if (Date.now() - since >= 5_000) break;
			await page.waitForTimeout(250);
			await idle(10_000);
		}
	}
	await page.evaluate(async () => {
		await document.fonts.ready;
		const imgs = [...document.images];
		await Promise.all(
			imgs.map(async (img) => {
				img.loading = 'eager';
				if (!img.complete)
					await new Promise((r) => {
						img.addEventListener('load', r, { once: true });
						img.addEventListener('error', r, { once: true });
						setTimeout(r, 10_000);
					});
				try {
					await img.decode();
				} catch {}
			}),
		);
	});
	// Layout must be stable: same height on consecutive frames.
	let last = -1;
	for (let i = 0; i < 20; i++) {
		const h = await page.evaluate(
			() =>
				new Promise((r) =>
					requestAnimationFrame(() => requestAnimationFrame(() => r(document.documentElement.scrollHeight))),
				),
		);
		if (h === last) break;
		last = h;
		await page.waitForTimeout(150);
	}
	await idle(5_000);
}

export function makeContextOptions(manifest, vpName) {
	const vp = manifest.viewports[vpName];
	return {
		viewport: { width: vp.width, height: vp.height },
		deviceScaleFactor: vp.deviceScaleFactor ?? 1,
		isMobile: !!vp.isMobile,
		hasTouch: !!vp.hasTouch,
		userAgent: vp.userAgent,
		locale: manifest.locale ?? 'en-US',
		timezoneId: manifest.timezone ?? 'UTC',
		colorScheme: 'light',
		reducedMotion: 'reduce',
		serviceWorkers: 'block',
	};
}

/**
 * @param {object} p
 * @param {import('playwright').Browser} p.browser
 * @param {object} p.manifest
 * @param {object} p.kase  expanded case
 * @param {string} p.baseURL
 * @param {"record"|"replay"} p.mode
 * @param {string} p.harPath
 */
export async function runCase({ browser, manifest, kase, baseURL, mode, harPath, log, retry = false }) {
	const origin = new URL(baseURL).origin;
	const screenshots = [];
	const snapshot = { id: kase.id };

	if (kase.kind === 'text') {
		const ctx = await browser.newContext({ userAgent: manifest.viewports.desktop.userAgent });
		const res = await ctx.request.get(baseURL + kase.path, {
			maxRedirects: 0,
			failOnStatusCode: false,
		});
		const headers = res.headers();
		snapshot.status = res.status();
		snapshot.headers = headerSnapshot(headers, manifest.ignoreHeaders);
		const ct = headers['content-type'] ?? '';
		const body = await res.text();
		if (/html/.test(ct) && !kase.keepHtml) snapshot.body = '(html omitted; covered by screenshots)';
		else snapshot.body = body;
		await ctx.close();
		return { screenshots, snapshot: normalize(snapshot, origin) };
	}

	const ctx = await browser.newContext(makeContextOptions(manifest, kase.viewport));
	await ctx.clock.setFixedTime(new Date(kase.now ?? manifest.fixedTime));
	await ctx.addInitScript({
		content: DETERMINISM.replaceAll(
			'__PARITY__',
			JSON.stringify({
				seed: manifest.randomSeed,
				css: manifest.injectCss ?? '',
				fastTimeouts: manifest.fastTimeouts ?? [],
			}),
		),
	});

	const thirdParty = new Set();
	const isThirdParty = (u) => /^https?:/.test(u) && !u.startsWith(origin);
	// Route precedence: the LAST registered handler runs first.
	// 3rd: in replay, a third-party request the HAR does not have is aborted
	//      and listed (routeFromHAR's own notFound:"abort" hangs the request).
	const harMisses = new Set();
	const diagnostics = {};
	const thirdPartyRe = new RegExp(`^(?!${escapeRe(origin)})https?://`);
	if (mode !== 'record') {
		await ctx.route(thirdPartyRe, (route) => {
			const u = new URL(route.request().url());
			harMisses.add(`${route.request().method()} ${u.origin}${u.pathname}`);
			return route.abort('internetdisconnected');
		});
	}
	// 2nd: replay (or record, in record mode) from the per-case HAR.
	await ctx.routeFromHAR(harPath, {
		url: thirdPartyRe,
		update: mode === 'record',
		updateContent: 'embed',
		updateMode: 'minimal',
		notFound: 'fallback',
	});
	// 1st: a top-level navigation off the app origin (login / checkout / My
	//      Account handoffs) is aborted and its target recorded: where the site
	//      sends the shopper is the contract, not the third-party page itself.
	const externalNavigations = [];
	await ctx.route(thirdPartyRe, (route) => {
		const req = route.request();
		let top = false;
		try {
			top = req.isNavigationRequest() && !req.frame().parentFrame();
		} catch {}
		if (!top) return route.fallback();
		externalNavigations.push(req.url());
		return route.abort('blockedbyclient');
	});
	// 1st (app origin): a server-side redirect off the origin (/login,
	// /checkout, /pvt/account -> VTEX) is followed by Chromium internally, and
	// Playwright routes never see a redirect hop, so the handler above would
	// never fire and the third-party page would load. Top-level document
	// navigations to the app are therefore fetched here without following
	// redirects; an off-origin 3xx is recorded under `serverRedirects`, its
	// target under externalNavigations, and the navigation is aborted.
	const serverRedirects = [];
	const docBodies = new Map();
	// Top-level document requests on the app origin, the harness's own `goto`s
	// and any the page starts itself (a reload); capture() uses them to tell a
	// page that replaced itself while it was being shot.
	const docNavs = { started: 0, done: 0 };
	const selfReloads = [];
	const originRe = new RegExp(`^${escapeRe(origin)}/`);
	await ctx.route(originRe, async (route) => {
		const req = route.request();
		let top = false;
		try {
			top = req.isNavigationRequest() && !req.frame().parentFrame();
		} catch {}
		if (!top) return route.fallback();
		docNavs.started++;
		try {
			return await answerDocument(route, req);
		} finally {
			docNavs.done++;
		}
	});
	// Fetches a top-level document for the browser (see above).
	const answerDocument = async (route, req) => {
		let res;
		try {
			// One retry when the server resets the connection (the request went out
			// on a pooled keep-alive socket the server had already closed, seen on
			// the draft pages' self-reload): a transport error, not a response, so
			// the browser would otherwise be left on Chromium's error page.
			const fetchDoc = () => route.fetch({ maxRedirects: 0, timeout: 60_000 });
			res = await fetchDoc().catch((err) => {
				if (!/ECONNRESET/.test(err.message) || !['GET', 'HEAD'].includes(req.method())) throw err;
				log(
					`  [doc] ${kase.id}: ${req.method()} ${new URL(req.url()).pathname} reset by the server; retrying once`,
				);
				return fetchDoc();
			});
		} catch (err) {
			if (process.env.PARITY_DEBUG)
				log(`    route.fetch failed for ${req.url().slice(0, 120)}: ${err.message.split('\n')[0]}`);
			// context closed mid-flight (case already over): nothing to answer
			return route.abort().catch(() => {});
		}
		const loc = res.headers()['location'];
		if (res.status() >= 300 && res.status() < 400 && loc) {
			const abs = new URL(loc, req.url()).href;
			if (!abs.startsWith(`${origin}/`)) {
				const u = new URL(req.url());
				serverRedirects.push({
					from: u.pathname + u.search,
					status: res.status(),
					location: abs,
					headers: headerSnapshot(res.headers(), manifest.ignoreHeaders),
				});
				// Chromium would follow this hop internally (a fulfilled redirect's
				// next hop is not routable either), so the handoff ends here.
				externalNavigations.push(abs);
				return route.abort('blockedbyclient');
			}
		}
		// Keep the document body: once the page navigates on (a client-side
		// handoff) Playwright may no longer hand out the response body.
		try {
			docBodies.set(req.url(), await res.text());
		} catch {}
		return route.fulfill({ response: res }).catch((err) => {
			if (process.env.PARITY_DEBUG)
				log(`    route.fulfill failed for ${req.url().slice(0, 120)}: ${err.message.split('\n')[0]}`);
		});
	};
	// 1st: blocked hosts (analytics) never leave the browser, in either mode.
	// Their URLs are kept out of thirdPartyRequests: beacons (e.g. the
	// sp.vtex.com search event) fire on timers/debounces, so whether one lands
	// before the capture ends is a race, not a property of the page.
	const blockRes = (manifest.thirdParty?.block ?? []).map(globToRegExp);
	const isBlocked = (u) => blockRes.some((re) => re.test(u));
	// `thirdParty.ignore`: requests that are allowed (replayed) but left out
	// of the snapshot, because whether they complete before the shot is a race.
	const ignoreRes = (manifest.thirdParty?.ignore ?? []).map(globToRegExp);
	const isIgnored = (u) => ignoreRes.some((re) => re.test(u));
	for (const pattern of manifest.thirdParty?.block ?? []) {
		await ctx.route(pattern, (route) => route.abort('blockedbyclient'));
	}
	// 0th: the analytics SDK script is replaced by a recorder exposing the same
	// `window.stonks.{view,event}` API, so the analytics contract (pageviews on
	// load + SPA navigations, DECO.events forwarded with params) is snapshotted
	// without any beacon leaving the browser.
	const analytics = [];
	if (manifest.analyticsStub?.script) {
		await ctx.exposeBinding('__parityAnalytics', (_src, entry) => {
			analytics.push(entry);
		});
		await ctx.route(manifest.analyticsStub.script, (route) =>
			route.fulfill({ status: 200, contentType: 'application/javascript', body: ANALYTICS_STUB }),
		);
	}
	// Only requests that completed count: Chromium starts and then cancels
	// some (the art-direction <source> candidates of a <picture>, superseded
	// srcset picks), and whether a cancelled one is ever issued is a race.
	// Images are summarised by origin only: which srcset candidate (96w, 360w,
	// 1080w, ...) a card or thumb fetches is decided by layout and load order,
	// and what an image looks like is what the screenshots compare.
	const thirdPartyImageOrigins = new Set();
	ctx.on('requestfinished', (r) => {
		if (!isThirdParty(r.url()) || isBlocked(r.url()) || isIgnored(r.url())) return;
		const u = new URL(r.url());
		if (r.resourceType() === 'image') thirdPartyImageOrigins.add(u.origin);
		else thirdParty.add(`${r.method()} ${u.origin}${u.pathname}`);
	});

	const page = await ctx.newPage();
	// No memory/HTTP cache: Chromium's srcset selection prefers a candidate
	// that is already cached, so when the same photo is shown at two sizes on
	// one page (a card's main image and another card's thumb), which file a
	// given <img> paints depended on load order.
	try {
		const cdp = await ctx.newCDPSession(page);
		await cdp.send('Network.enable');
		await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
	} catch {}
	trackNetwork(page, manifest.stuckRequestMs);
	// Responses seen so far (URL list), for the `waitForResponse` step.
	const seenResponses = [];
	page.on('response', (r) => seenResponses.push(r.url()));
	if (process.env.PARITY_DEBUG) {
		const t0 = Date.now();
		const ts = () => ((Date.now() - t0) / 1000).toFixed(1);
		page.on('request', (r) => log(`    ${ts()} > ${r.method()} ${r.url().slice(0, 120)}`));
		page.on('requestfinished', (r) => log(`    ${ts()} < ${r.url().slice(0, 120)}`));
		page.on('requestfailed', (r) => log(`    ${ts()} x ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));
		page.on('framenavigated', (f) => {
			if (!f.parentFrame()) log(`    ${ts()} NAV ${f.url().slice(0, 160)}`);
		});
	}
	page.setDefaultTimeout(30_000);
	const flowSnap = {};
	let n = 0;

	// A page can load a new document by itself after the harness's `goto` (the
	// draft pages on desktop: Next's router gives up on a route load and
	// reloads the page). A capture that overlaps such a reload would shoot the
	// half-replaced document (or fail on a destroyed context). capture() runs
	// again once the new document has loaded, so what is shot and compared is
	// the page the reload settles on, whatever it shows; the reload itself is
	// listed in the run summary (`selfReloads`). A page that keeps reloading
	// is retried once by the case loop, then shot as it is.
	const capture = async (name, opts = {}) => {
		for (let round = 0; ; round++) {
			const before = docNavs.started;
			let dom = null;
			let error = null;
			try {
				dom = await captureOnce(name, opts);
			} catch (err) {
				error = err;
			}
			const reloaded = docNavs.started !== before || docNavs.done !== docNavs.started;
			if (!reloaded) {
				if (error) throw error;
				return dom;
			}
			selfReloads.push({ capture: name, url: page.url() });
			log(`  [reload] ${kase.id}: the page loaded a new document during capture "${name}"; capturing again`);
			if (round >= 2) {
				if (!retry) throw new Error(`parity-retry: the page kept reloading itself at capture "${name}"`);
				if (error) throw error;
				return dom;
			}
			if (dom) {
				screenshots.pop();
				n--;
			}
			// Wait for the new document to arrive and load.
			for (let i = 0; i < 600 && docNavs.done !== docNavs.started; i++) await page.waitForTimeout(100);
			await page.waitForLoadState('load', { timeout: 20_000 }).catch(() => {});
			page.__parityNavAt = Date.now();
		}
	};
	const captureOnce = async (name, opts = {}) => {
		await settle(page, opts);
		// A full-page shot paints position:fixed chrome (the header, which turns
		// into a compact bar once scrolled) at the current scroll offset, and a
		// flow's clicks leave the page scrolled wherever the element was: shoot
		// full pages from the top, after the header has reacted.
		if (opts.fullPage !== false) {
			const y = await page.evaluate(() => window.scrollY).catch(() => 0);
			if (y > 0) {
				await page.evaluate(() => window.scrollTo(0, 0));
				await page.waitForTimeout(400);
				await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
				await page.waitForTimeout(600);
			}
		}
		// A client-fetched placeholder still showing inside the first viewport
		// after settle() means the page's own data fetch never landed this time
		// (seen once on a CMS listing landing): retried once by the case loop.
		const stuck = await page
			.evaluate((sel) => {
				const h = window.innerHeight;
				return [...document.querySelectorAll(sel)].some((el) => {
					const r = el.getBoundingClientRect();
					return r.width > 0 && r.height > 0 && r.top + window.scrollY < h;
				});
			}, SKELETONS)
			.catch(() => false);
		// The retry shoots whatever is there (a placeholder that never resolves
		// is then part of the page, and shows up as a difference if it is new).
		if (stuck && !retry)
			throw new Error(`parity-retry: placeholder still in the first viewport at capture "${name}"`);
		// Visual stability: keep shooting until two consecutive frames are
		// byte-identical (drawers/badges settling after a click).
		// pages.json `masks`: regions whose pixels are timing-dependent in the
		// site itself (documented per rule) are painted over in every capture,
		// baseline and actual alike.
		const masks = (manifest.masks ?? [])
			.filter((m) => !m.cases || m.cases.includes(kase.id))
			.map((m) => page.locator(m.selector));
		// Horizontal scrollers (scroll-snap carousels, the slider's track) come
		// to rest at an offset that depends on when their items laid out; every
		// one is rewound to its start before each shot (no flow scrolls a
		// carousel on purpose).
		const rewind = () =>
			page
				.evaluate(() => {
					for (const el of document.querySelectorAll('*')) {
						if (el.scrollLeft > 0 && el.scrollWidth > el.clientWidth) el.scrollLeft = 0;
					}
				})
				.catch(() => {});
		const shoot = async () => {
			await rewind();
			// determinism.js item 7: the screenshot's own window resize never
			// reaches the page; unmuted two frames after, once the restoring
			// resize has been dispatched.
			await page.evaluate(() => (window.__parityMuteResize = true)).catch(() => {});
			try {
				return await screenshot();
			} finally {
				await page
					.evaluate(
						() =>
							new Promise((r) =>
								requestAnimationFrame(() =>
									requestAnimationFrame(() => {
										window.__parityMuteResize = false;
										r();
									}),
								),
							),
					)
					.catch(() => {});
			}
		};
		const screenshot = () =>
			page.screenshot({
				fullPage: opts.fullPage !== false,
				animations: 'disabled',
				caret: 'hide',
				scale: 'css',
				// A full-page capture of a long page can exceed Playwright's 30 s
				// default while other builds load the machine; that is a timing
				// failure, not a parity one.
				timeout: 120_000,
				...(masks.length ? { mask: masks, maskColor: '#FF00FF' } : {}),
			});
		// Before every shot, every <img> currently in the DOM (a src swapped
		// after hydration, a blur-up placeholder replaced, a failed image whose
		// alt text is still to be painted) must have finished loading/erroring
		// and decoding; then two consecutive frames 400 ms apart must match.
		const imagesDone = () =>
			page
				.evaluate(async () => {
					await Promise.all(
						[...document.images].map(async (img) => {
							if (!img.complete)
								await new Promise((r) => {
									img.addEventListener('load', r, { once: true });
									img.addEventListener('error', r, { once: true });
									setTimeout(r, 10_000);
								});
							try {
								await img.decode();
							} catch {}
						}),
					);
					await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
				})
				.catch(() => {});
		// External SVG sprites (`<use href="/sprites-*.svg#id">`, the store's
		// Icon component): Chromium paints the icon blank until the sprite
		// document arrives and fires no event for it. Wait (bounded) until a
		// response for every referenced sprite has been seen, then give the
		// repaint a moment.
		const sprites = await page
			.evaluate(() => [
				...new Set(
					[...document.querySelectorAll('use')]
						.map((u) => u.getAttribute('href') || u.getAttribute('xlink:href') || '')
						.filter((h) => /\.svg#/.test(h))
						.map((h) => new URL(h.split('#')[0], location.href).href),
				),
			])
			.catch(() => []);
		if (sprites.length) {
			const seen = () => sprites.every((sp) => seenResponses.some((r) => r.split('#')[0] === sp));
			for (let i = 0; i < 100 && !seen(); i++) await page.waitForTimeout(100);
			// The response alone is not enough: the referenced symbol is laid
			// out a moment later. A <use> whose external symbol is not resolved
			// yet has an empty bounding box; wait (bounded) until every visible
			// one has a box.
			const unresolved = () =>
				page
					.evaluate(
						() =>
							[...document.querySelectorAll('use')].filter((u) => {
								const h = u.getAttribute('href') || u.getAttribute('xlink:href') || '';
								if (!/\.svg#/.test(h)) return false;
								const svg = u.ownerSVGElement;
								const r = svg?.getBoundingClientRect();
								if (!r || r.width === 0 || r.height === 0) return false;
								if (getComputedStyle(svg).visibility === 'hidden') return false;
								try {
									const b = u.getBBox();
									return b.width === 0 && b.height === 0;
								} catch {
									return true;
								}
							}).length,
					)
					.catch(() => 0);
			for (let i = 0; i < 50 && (await unresolved()) > 0; i++) await page.waitForTimeout(100);
			await page.waitForTimeout(300);
		}
		await imagesDone();
		let buf = await shoot();
		for (let i = 0; i < 15; i++) {
			await page.waitForTimeout(400);
			await imagesDone();
			const next = await shoot();
			if (next.equals(buf)) break;
			buf = next;
		}

		const dom = await page.evaluate(extractSeoInPage, null);
		const u = new URL(page.url());
		screenshots.push({ name, buf });
		flowSnap[name] = { url: u.pathname + u.search, title: dom.head.title };
		n++;
		return dom;
	};

	const gotoAndRecord = async (p) => {
		let res;
		page.__parityNavAt = Date.now();
		try {
			// `load` is awaited separately and bounded: a CMS-injected widget script
			// can keep the load event pending (the 404 page never fires it once the
			// CodePlayer scripts start before load); settle() covers the rest.
			res = await page.goto(baseURL + p, { waitUntil: 'domcontentloaded' });
			await page.waitForLoadState('load', { timeout: 20_000 }).catch(() => {});
		} catch (err) {
			// The page handed off to a third-party origin (aborted on purpose).
			if (externalNavigations.length) return { res: null, html: null, handoff: true };
			throw err;
		}
		const html = res
			? (docBodies.get(res.url()) ?? docBodies.get(res.request().url()) ?? (await res.text().catch(() => null)))
			: null;
		return { res, html };
	};

	try {
		if (kase.kind === 'page') {
			const { res, html, handoff } = await gotoAndRecord(kase.path);
			if (handoff) {
				// Server-side handoff (e.g. /login -> VTEX): nothing renders on the
				// app origin, so the redirect itself is the snapshot; no screenshot.
				const r = serverRedirects.find((x) => x.from === kase.path) ?? serverRedirects[0] ?? null;
				snapshot.status = r?.status ?? null;
				snapshot.headers = r?.headers ?? null;
				snapshot.handoff = true;
			} else {
				snapshot.status = res?.status() ?? null;
				snapshot.headers = res ? headerSnapshot(await res.allHeaders(), manifest.ignoreHeaders) : null;
				try {
					// The SSR body is parsed in the page (it reads the page's origin).
					// The page may be replacing its document by itself right now (the
					// draft pages' self-reload), which destroys the evaluation context:
					// parse again once the new document is there; capture() then
					// handles the reload itself.
					snapshot.ssr = null;
					for (let attempt = 0; html; attempt++) {
						try {
							snapshot.ssr = await page.evaluate(extractSeoInPage, html);
							break;
						} catch (err) {
							if (attempt >= 3 || !/Execution context was destroyed/.test(err.message)) throw err;
							await page.waitForLoadState('domcontentloaded', { timeout: 20_000 }).catch(() => {});
						}
					}
					const dom = await capture('page', {
						fullPage: kase.fullPage !== false,
						scroll: kase.scroll,
						revealSections: kase.revealSections,
					});
					snapshot.dom = dropDomMeta(dom, manifest.domIgnoreMeta);
					const u = new URL(page.url());
					// finalUrl: "path" drops the query for pages whose client rewrites it racily.
					snapshot.finalUrl = kase.finalUrl === 'path' ? u.pathname : u.pathname + u.search;
				} catch (err) {
					if (!externalNavigations.length) throw err;
				}
				if (externalNavigations.length) {
					// Client-side handoff (e.g. /checkout's redirector): the aborted
					// navigation replaces the document at a timing-dependent moment, so
					// whatever was (or was not) shot before it is not a property of the
					// page. The SSR snapshot, status and handoff target are the contract.
					screenshots.length = 0;
					delete snapshot.dom;
					delete snapshot.finalUrl;
					snapshot.handoff = 'client';
					// Which requests complete before the handoff replaces the document
					// is timing-dependent too.
					thirdParty.clear();
					thirdPartyImageOrigins.clear();
					if (html && snapshot.ssr == null) {
						const blank = await ctx.newPage();
						snapshot.ssr = await blank.evaluate(extractSeoInPage, html);
						await blank.close();
					}
				}
			}
		} else if (kase.kind === 'flow') {
			snapshot.steps = flowSnap;
			snapshot.values = {};
			for (const step of kase.steps) {
				if (step.viewports && !step.viewports.includes(kase.viewport)) continue;
				const [op, arg] = Object.entries(step).find(
					([k]) => !['fullPage', 'timeout', 'scroll', 'optional', 'viewports', 'quietMs'].includes(k),
				);
				const t = step.timeout ?? 30_000;
				try {
					switch (op) {
						case 'goto': {
							const { res, handoff } = await gotoAndRecord(arg);
							if (handoff) {
								snapshot.values[`status:${arg}`] = 'handoff';
								break;
							}
							snapshot.values[`status:${arg}`] = res?.status() ?? null;
							// The page may replace its document by itself while it settles
							// (the draft pages' self-reload): settle the document it lands
							// on, like capture() does (listed under `selfReloads`).
							for (let round = 0; ; round++) {
								const before = docNavs.started;
								try {
									await settle(page, { scroll: false });
									if (docNavs.started === before && docNavs.done === docNavs.started) break;
								} catch (err) {
									if (docNavs.started === before && docNavs.done === docNavs.started) throw err;
								}
								selfReloads.push({ step: `goto ${arg}`, url: page.url() });
								log(
									`  [reload] ${kase.id}: the page loaded a new document while settling "goto ${arg}"; settling again`,
								);
								if (round >= 2)
									throw new Error(`parity-retry: the page kept reloading itself after "goto ${arg}"`);
								for (let i = 0; i < 600 && docNavs.done !== docNavs.started; i++)
									await page.waitForTimeout(100);
								await page.waitForLoadState('load', { timeout: 20_000 }).catch(() => {});
							}
							break;
						}
						case 'click':
							await page.locator(arg).first().click({ timeout: t });
							break;
						case 'fill':
							await page.locator(arg[0]).first().fill(arg[1], { timeout: t });
							break;
						case 'type':
							await page.locator(arg[0]).first().pressSequentially(arg[1], { delay: 30, timeout: t });
							break;
						case 'press':
							await page.locator(arg[0]).first().press(arg[1], { timeout: t });
							break;
						case 'select':
							await page.locator(arg[0]).first().selectOption(arg[1], { timeout: t });
							break;
						case 'check':
							await page.locator(arg).first().check({ timeout: t });
							break;
						case 'hover':
							await page.locator(arg).first().hover({ timeout: t });
							break;
						case 'wheel':
							// A real input gesture (some UIs, e.g. the gallery sentinels,
							// stay inert until the shopper's first wheel/touch/key input).
							await page.mouse.move(Math.floor(page.viewportSize().width / 2), 200);
							await page.mouse.wheel(0, arg);
							break;
						case 'scrollTo':
							await page.evaluate(
								(to) =>
									window.scrollTo(0, to === 'bottom' ? document.documentElement.scrollHeight : to),
								arg,
							);
							break;
						case 'key':
							await page.keyboard.press(arg);
							break;
						case 'waitForResponse': {
							// Waits until a response whose URL contains `arg` has arrived
							// since the page opened (no race with registering a listener).
							const deadline = Date.now() + t;
							while (!seenResponses.some((u) => u.includes(arg))) {
								if (Date.now() > deadline) throw new Error(`no response matching ${arg}`);
								await page.waitForTimeout(100);
							}
							break;
						}
						case 'waitForHidden':
							await page.locator(arg).first().waitFor({ state: 'hidden', timeout: t });
							break;
						case 'waitFor':
							await page.locator(arg).first().waitFor({ state: 'visible', timeout: t });
							break;
						case 'waitForURL':
							await page.waitForURL(arg, { timeout: t });
							break;
						case 'settle':
							await settle(page, { scroll: step.scroll, quietMs: step.quietMs });
							break;
						case 'capture':
							await capture(arg, { fullPage: step.fullPage, scroll: step.scroll });
							break;
						case 'url': {
							const u = new URL(page.url());
							snapshot.values[arg] = u.pathname + u.search;
							break;
						}
						case 'attr': {
							const v = await page.locator(arg.selector).first().getAttribute(arg.attr, { timeout: t });
							snapshot.values[arg.name] = v;
							break;
						}
						case 'text': {
							snapshot.values[arg.name] = (
								await page.locator(arg.selector).first().innerText({ timeout: t })
							).trim();
							break;
						}
						case 'count': {
							snapshot.values[arg.name] = await page.locator(arg.selector).count();
							break;
						}
						default:
							throw new Error(`unknown step op ${op}`);
					}
				} catch (err) {
					if (step.optional) {
						snapshot.values[`skipped:${op}`] = true;
						continue;
					}
					// A known transient keeps its `parity-retry:` prefix, so the case loop retries it.
					const retryable = /^parity-retry:/.test(err.message) ? 'parity-retry: ' : '';
					throw new Error(`${retryable}step ${JSON.stringify(step)} failed: ${err.message.split('\n')[0]}`);
				}
			}
		}
	} finally {
		if (manifest.analyticsStub?.script) snapshot.analytics = analyticsSnapshot(analytics);
		snapshot.thirdPartyRequests = [...thirdParty].sort();
		snapshot.thirdPartyImageOrigins = [...thirdPartyImageOrigins].sort();
		// Not part of the snapshot: which aborted/cancelled requests (e.g. the
		// art-direction <source> candidates a <picture> starts and drops) reach
		// the network before Chromium cancels them is a race. They are reported
		// per case in the run summary instead; thirdPartyRequests stays the contract.
		diagnostics.harMisses = [...harMisses].sort();
		diagnostics.selfReloads = selfReloads;
		// `handoffQuery: false` (flows): compare handoff targets without their
		// query, for a target whose query carries racy client state.
		if (externalNavigations.length)
			snapshot.externalNavigations =
				kase.handoffQuery === false ? externalNavigations.map((u) => u.split('?')[0]) : externalNavigations;
		if (serverRedirects.length) snapshot.serverRedirects = serverRedirects.map(({ headers, ...r }) => r);
		await ctx.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {});
		await ctx.close(); // flushes HAR in record mode
	}
	return { screenshots, snapshot: normalize(snapshot, origin), diagnostics };
}
