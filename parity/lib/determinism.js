// Injected with context.addInitScript() before any page script runs.
// The config placeholder below is replaced with {seed} by the harness.
/* global __PARITY__, window, document, MutationObserver */
(() => {
	const cfg = __PARITY__;
	// Resource timing must keep every entry: capture.mjs waits for SVG sprite
	// documents through performance.getEntriesByName().
	try {
		performance.setResourceTimingBufferSize(100000);
	} catch {}
	// 1. Seeded Math.random (mulberry32).
	let a = cfg.seed >>> 0;
	Math.random = function parityRandom() {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	// 1b. Seeded Web Crypto randomness. The Synerise browser identity
	//     (src/sdk/synerise/browser.ts) and the VTEX IS session/anonymous ids
	//     are crypto.randomUUID(); they ride in /api/graphql request bodies,
	//     which key the server-side upstream recordings.
	let b = (cfg.seed ^ 0x9e3779b9) >>> 0;
	const nextByte = () => {
		b = (b + 0x6d2b79f5) >>> 0;
		let t = b;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) & 0xff;
	};
	if (window.crypto) {
		const fill = function (arr) {
			const u8 = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
			for (let i = 0; i < u8.length; i++) u8[i] = nextByte();
			return arr;
		};
		try {
			Object.defineProperty(window.crypto, 'getRandomValues', { value: fill, configurable: true });
			Object.defineProperty(window.crypto, 'randomUUID', {
				configurable: true,
				value: () => {
					const h = [...fill(new Uint8Array(16))];
					h[6] = (h[6] & 0x0f) | 0x40;
					h[8] = (h[8] & 0x3f) | 0x80;
					const x = h.map((v) => v.toString(16).padStart(2, '0')).join('');
					return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
				},
			});
		} catch {
			// non-configurable in this engine: leave the real implementation
		}
	}
	// 2. Long-period intervals (carousel autoplay, countdown ticks) never fire:
	//    their effect depends on wall-clock time between steps. Short intervals
	//    (< 1s, used for polling/animation helpers) keep working.
	const realSetInterval = window.setInterval.bind(window);
	window.setInterval = function (fn, ms, ...rest) {
		if (typeof ms === 'number' && ms >= 1000) return realSetInterval(() => {}, 2 ** 31 - 1);
		return realSetInterval(fn, ms, ...rest);
	};
	// 2b. pages.json `fastTimeouts`: setTimeout delays (exact ms values) that
	//     fire immediately instead. For timers a component restarts on every
	//     re-render, which otherwise fire at a timing-dependent moment (or not
	//     at all before the shot).
	const fast = new Set(cfg.fastTimeouts || []);
	if (fast.size) {
		const realSetTimeout = window.setTimeout.bind(window);
		window.setTimeout = function (fn, ms, ...rest) {
			return realSetTimeout(fn, fast.has(ms) ? 0 : ms, ...rest);
		};
	}
	// 3. No animations / transitions / caret blink / smooth scroll.
	//    Declared in a cascade layer that is inserted FIRST in <head>: for
	//    !important declarations the earliest layer wins, which is the only way
	//    to beat `!important` rules inside Tailwind v4 / DaisyUI 5 layers.
	const css = `@layer parity{*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}${cfg.css || ''}}`;
	const style = document.createElement('style');
	style.id = '__parity_css';
	style.textContent = css;
	const place = () => {
		const head = document.head;
		if (!head) return false;
		if (head.firstChild !== style) head.insertBefore(style, head.firstChild);
		return true;
	};
	// Keep it there: hydration of <head> removes nodes React did not render.
	place();
	// 3b. Videos never play: which frame an autoplaying hero video shows at
	//     capture time depends on timing. play() resolves without playing and
	//     any playback that starts anyway (autoplay attribute) is paused and
	//     rewound, so the first frame (or the poster) is what renders.
	const realPause = HTMLMediaElement.prototype.pause;
	HTMLMediaElement.prototype.play = function () {
		realPause.call(this);
		return Promise.resolve();
	};
	document.addEventListener(
		'playing',
		(e) => {
			const v = e.target;
			if (v instanceof HTMLMediaElement) {
				realPause.call(v);
				try {
					v.currentTime = 0;
				} catch {}
			}
		},
		true,
	);
	// 4a. Every srcset is pinned to the candidate Chromium's selection logic
	//     picks from DPR + `sizes` alone. Chromium otherwise swaps in a
	//     higher-density candidate that is already in the document's memory
	//     cache (AvoidDownloadIfHigherDensityResourceIsInCache, which the CDP
	//     cache switch does not reach), so a 44px thumb painted from the 96w file
	//     in one run and from the 360w file another card had already loaded in
	//     the next. Keeping only the cache-free winner (with its descriptor and
	//     `sizes`) renders exactly what a cold visit renders, every time.
	const lenCache = new Map();
	const toPx = (len) => {
		if (lenCache.has(len)) return lenCache.get(len);
		const host = document.body || document.documentElement;
		if (!host) return NaN;
		const probe = document.createElement('div');
		probe.style.cssText = 'position:absolute;visibility:hidden;height:0;width:' + len;
		host.appendChild(probe);
		const px = probe.style.width ? probe.getBoundingClientRect().width : NaN;
		probe.remove();
		lenCache.set(len, px);
		return px;
	};
	const splitTop = (str) => {
		const out = [];
		let depth = 0;
		let cur = '';
		for (const ch of str) {
			if (ch === '(') depth++;
			else if (ch === ')') depth--;
			if (ch === ',' && depth === 0) {
				out.push(cur);
				cur = '';
			} else cur += ch;
		}
		out.push(cur);
		return out.map((x) => x.trim()).filter(Boolean);
	};
	const slotWidth = (sizes) => {
		if (sizes && sizes.trim() && sizes.trim() !== 'auto') {
			for (const entry of splitTop(sizes)) {
				const m = /((?:calc|min|max|clamp)\(.*\)|[\d.]+[a-z%]*)\s*$/i.exec(entry);
				if (!m) continue;
				const media = entry.slice(0, m.index).trim();
				if (media && !window.matchMedia(media).matches) continue;
				const px = toPx(m[1]);
				if (Number.isFinite(px)) return px;
			}
		}
		return toPx('100vw');
	};
	const pinSrcset = (el) => {
		if (el.getAttribute('sizes') === 'auto') return;
		const srcset = el.getAttribute('srcset');
		if (!srcset || el.__paritySrcset === srcset) return;
		const cands = [];
		for (const raw of srcset.split(/\s*,\s+/)) {
			const parts = raw.trim().split(/\s+/);
			if (!parts[0]) continue;
			cands.push({ raw: raw.trim(), url: parts[0], d: parts[1] || '1x' });
		}
		if (cands.length < 2) {
			el.__paritySrcset = srcset;
			return;
		}
		let slot = NaN;
		for (const c of cands) {
			const n = parseFloat(c.d);
			if (/w$/.test(c.d)) {
				if (!Number.isFinite(slot)) slot = slotWidth(el.getAttribute('sizes'));
				c.density = n / slot;
			} else c.density = n;
		}
		if (cands.some((c) => !Number.isFinite(c.density) || c.density <= 0)) return;
		cands.sort((x, y) => x.density - y.density);
		const dpr = window.devicePixelRatio || 1;
		// Chromium html_srcset_parser.cc SelectionLogic.
		let i = 0;
		for (; i < cands.length - 1; i++) {
			const next = cands[i + 1].density;
			if (next < dpr) continue;
			const cur = cands[i].density;
			if ((dpr <= 1 && dpr > cur) || dpr >= Math.sqrt(cur * next)) i++;
			break;
		}
		const pinned = cands[i].raw;
		el.__paritySrcset = pinned;
		el.setAttribute('srcset', pinned);
	};
	const pinAll = (root) => {
		if (root.nodeType !== 1) return;
		if ((root.tagName === 'IMG' || root.tagName === 'SOURCE') && root.hasAttribute('srcset')) pinSrcset(root);
		if (root.querySelectorAll) for (const el of root.querySelectorAll('img[srcset],source[srcset]')) pinSrcset(el);
	};
	// 4. Every <img> loads eagerly the moment it is attached. Native lazy
	//    loading decides by viewport distance at a timing-dependent moment
	//    (e.g. the colour-swatch strips of product cards, mounted after
	//    hydration), so which thumbnails load would otherwise vary run to run.
	const eager = (root) => {
		if (root.nodeType !== 1) return;
		if (root.tagName === 'VIDEO') {
			root.autoplay = false;
			root.removeAttribute('autoplay');
		}
		if (root.tagName === 'IMG') {
			if (root.getAttribute('loading') !== 'eager') root.setAttribute('loading', 'eager');
		} else if (root.getElementsByTagName) {
			for (const v of root.getElementsByTagName('video')) {
				v.autoplay = false;
				v.removeAttribute('autoplay');
			}
			for (const img of root.getElementsByTagName('img'))
				if (img.getAttribute('loading') !== 'eager') img.setAttribute('loading', 'eager');
		}
	};
	new MutationObserver((records) => {
		place();
		for (const r of records) {
			if (r.type === 'attributes') {
				if (r.attributeName === 'loading') eager(r.target);
				else pinAll(r.target);
			} else
				for (const n of r.addedNodes) {
					eager(n);
					pinAll(n);
				}
		}
	}).observe(document, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ['loading', 'srcset', 'sizes'],
	});
	// Belt and braces: anything that still starts (e.g. before the style is in
	// place) jumps to its end state, or is dropped if it never ends.
	const finish = (e) => {
		const t = e.target;
		if (!t || !t.getAnimations) return;
		for (const a of t.getAnimations()) {
			try {
				const timing = a.effect && a.effect.getComputedTiming();
				if (timing && Number.isFinite(timing.endTime)) a.finish();
				// Infinite / scroll-driven animations (spinners, DaisyUI's
				// root "set-page-has-scroll") have no stable end state: drop them.
				else a.cancel();
			} catch {
				// animation already gone
			}
		}
	};
	for (const ev of ['transitionrun', 'transitionstart', 'animationstart'])
		document.addEventListener(ev, finish, true);
	// 7. A full-page screenshot resizes the window for the capture (Chromium
	//    reports a 1x1 window, then the viewport again). The site re-renders on
	//    `resize` (src/hooks/useDevice.ts flips to mobile below 1220 px), so the
	//    shot could catch a re-mounted footer whose sprite icons are still
	//    loading, in some runs and not others. While capture.mjs shoots
	//    (`__parityMuteResize`), `resize` never reaches the page: the capture's
	//    own resize is not something a shopper does. (Media-query listeners are
	//    left alone: wrapping them broke the mobile search submit.)
	let muted = false;
	Object.defineProperty(window, '__parityMuteResize', {
		get: () => muted,
		set: (v) => {
			muted = !!v;
		},
	});
	window.addEventListener(
		'resize',
		(e) => {
			if (muted) e.stopImmediatePropagation();
		},
		true,
	);
})();
