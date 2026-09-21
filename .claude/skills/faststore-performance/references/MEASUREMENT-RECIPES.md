# Measurement recipes

Copy-paste procedures for the Chrome DevTools MCP and the browser. Every recipe here was used to
produce a finding in `DIAGNOSIS-CATALOG.md`.

## Contents

- [Set up a comparable trace](#set-up-a-comparable-trace)
- [Read the LCP breakdown](#read-the-lcp-breakdown)
- [Attribute CLS to real nodes](#attribute-cls-to-real-nodes)
- [Check where the LCP preload actually sits](#check-where-the-lcp-preload-actually-sits)
- [Prove the preload is being used](#prove-the-preload-is-being-used)
- [Compare server HTML against the live DOM](#compare-server-html-against-the-live-dom)
- [Track element geometry over time](#track-element-geometry-over-time)
- [Measure initial JS and confirm a library left the bundle](#measure-initial-js-and-confirm-a-library-left-the-bundle)
- [A/B a third party](#ab-a-third-party)
- [Diff CMS content semantically](#diff-cms-content-semantically)

---

## Set up a comparable trace

Serve the **production** build; a dev server proves nothing about bundles or CSS.

```bash
bun run build
```

Then serve it and open it in the DevTools MCP browser. On this repo port 3000 is often taken by
another project, so use an auto-port launch entry rather than fighting for it.

Emulate the Lighthouse mobile profile before tracing:

- viewport `412x823x2.625,mobile,touch`
- network `Slow 4G`
- CPU throttling `4`

Then `performance_start_trace` with `reload: true, autoStop: true`.

For desktop use `1440x900x1`.

**Read TTFB to confirm throttling took effect.** The trace summary prints
`CPU throttling: none / Network throttling: none` regardless, so it is not trustworthy. A TTFB of a
few ms means the run was unthrottled or served a 304 from cache.

To force a cold run, reload with `ignoreCache: true`.

---

## Read the LCP breakdown

`performance_analyze_insight` with `insightName: "LCPBreakdown"` gives the four subparts plus the LCP
element and its request (queued/sent/complete timings, priority, render-blocking flag, response
headers).

Useful companions: `NetworkDependencyTree` (critical chain + preconnect audit), `ThirdParties`
(transfer size and main-thread time per vendor), `DOMSize` (element count and the largest style
recalculations), `ForcedReflow`, `CLSCulprits`, `RenderBlocking`, `Cache`.

---

## Attribute CLS to real nodes

This is the recipe that matters most, because guessing here is expensive. Install a
`PerformanceObserver` **before** the document runs, via `navigate_page`'s `initScript`, and record
each shift's source nodes.

```js
window.__shifts = [];
const desc = (n) => {
  if (!n) return 'x';
  if (n.nodeType !== 1) n = n.parentElement;
  if (!n) return 'x';
  let e = n, id = '';
  while (e && !id) { if (e.id) id = e.id; e = e.parentElement; }
  return { id: id || '(no id)', cls: String(n.className || '').slice(0, 45) };
};
new PerformanceObserver((l) => {
  for (const e of l.getEntries()) {
    if (e.hadRecentInput) continue;
    window.__shifts.push({
      score: +e.value.toFixed(5),
      t: Math.round(e.startTime),
      sources: (e.sources || []).slice(0, 2).map((s) => ({
        target: desc(s.node),
        from: s.previousRect ? `${Math.round(s.previousRect.y)}y ${Math.round(s.previousRect.width)}x${Math.round(s.previousRect.height)}` : null,
        to: s.currentRect ? `${Math.round(s.currentRect.y)}y ${Math.round(s.currentRect.width)}x${Math.round(s.currentRect.height)}` : null,
      })),
    });
  }
}).observe({ type: 'layout-shift', buffered: true });
```

Then, after ~12 s, sum and sort:

```js
const s = window.__shifts || [];
({ cls: +s.reduce((a, x) => a + x.score, 0).toFixed(4),
   count: s.length,
   shifts: s.sort((a, b) => b.score - a.score).slice(0, 5) });
```

**Interpretation rules** (each of these was learned by getting it wrong first):

- Keep the `y` in the rects. An element whose `y` moved but whose size is unchanged is being pushed
  by something above it — chase the thing above, not this element.
- `currentRect: 0x0` may mean "pushed out of the viewport", not "unmounted". Verify against the
  settled DOM before claiming a node disappeared.
- Width-only changes with stable height are almost always the font swap, and they are small.
- Key any custom instrumentation by element `id`. Section indices shift as lazy sections mount.

---

## Check where the LCP preload actually sits

Byte offsets in the raw HTML, compared against the end of `<head>`:

```js
const html = await (await fetch(location.href, { cache: 'reload' })).text();
const headEnd = html.indexOf('</head>');
const preload = html.search(/rel="preload"[^>]*as="image"/);
({ htmlKB: Math.round(html.length / 1024),
   headEndKB: +(headEnd / 1024).toFixed(1),
   preloadAtKB: preload > 0 ? +(preload / 1024).toFixed(1) : 'not found',
   insideHead: preload > 0 && preload < headEnd });
```

To find what is pushing it down, measure the offsets of the landmarks between `<body>` and the
preload — opening and closing `<header>` is usually the answer on this store.

---

## Prove the preload is being used

Mechanism check, valid even on a warm local run:

```js
const r = performance.getEntriesByType('resource');
const hero = r.find((x) => x.name.includes('<hero-filename-fragment>'));
({ initiatorType: hero?.initiatorType,  // "link" = fetched by the preload
   startMs: Math.round(hero?.startTime),
   firstResources: r.slice().sort((a, b) => a.startTime - b.startTime).slice(0, 8)
     .map((x) => ({ t: Math.round(x.startTime), type: x.initiatorType, name: x.name.split('/').pop().slice(0, 40) })) });
```

`initiatorType: "link"` plus appearing in the first batch alongside the CSS is the proof. Also count
`loading="eager"` occurrences in the raw HTML — there should be exactly one hero image.

---

## Compare server HTML against the live DOM

This is how hydration-time insertions are found — the largest CLS cause on this store.

```js
const html = await (await fetch(location.href, { cache: 'reload' })).text();
const inSSR = [...new Set([...html.matchAll(/id="(<your-id-prefix>-[A-Za-z0-9]+)"/g)].map((m) => m[1]))];
const inDOM = [...document.querySelectorAll('[id^="<your-id-prefix>-"]')].map((e) => e.id);
({ inSSR, inDOM, onlyInDOM: inDOM.filter((i) => !inSSR.includes(i)) });
```

Anything in `onlyInDOM` was created by the client. If it lands inside the fold, it is a CLS source and
it is also invisible to crawlers.

Useful variants: compare slide/item counts per section between SSR and DOM to detect content that is
filtered differently on the client, and count `data-store-section-name` placeholders to see which
sections are lazy.

---

## Track element geometry over time

When a shift is hard to pin down, poll the suspects by `id`:

```js
window.__tl = [];
const ids = ['<id-a>', '<id-b>'];
const snap = () => {
  const row = { t: Math.round(performance.now()) };
  for (const id of ids) {
    const e = document.getElementById(id);
    if (!e) { row[id] = 'absent'; continue; }
    const r = e.getBoundingClientRect();
    row[id] = `${Math.round(r.width)}x${Math.round(r.height)} ar=${getComputedStyle(e).aspectRatio} parent=${Math.round(e.parentElement.getBoundingClientRect().width)}`;
  }
  window.__tl.push(row);
};
const iv = setInterval(snap, 200);
setTimeout(() => clearInterval(iv), 11000);
```

Then collapse to the moments where something changed. `absent` → present is the signal that the node
is client-only.

---

## Measure initial JS and confirm a library left the bundle

Resolve the page's real initial scripts from the build manifest and gzip them consistently:

```bash
node -e "
const m=require('./.next/build-manifest.json');const fs=require('fs'),zlib=require('zlib');
const files=[...new Set([...(m.pages['/']||[]),...(m.pages['/_app']||[])])].filter(f=>f.endsWith('.js'));
let gz=0; files.forEach(f=>{const b=fs.readFileSync('.next/'+f);gz+=zlib.gzipSync(b).length;
  console.log(String(Math.round(b.length/1024)).padStart(5)+' KB  '+String(Math.round(zlib.gzipSync(b).length/1024)).padStart(4)+' KB gz  '+f.split('/').pop());});
console.log('TOTAL gz: '+Math.round(gz/1024)+' KB');
"
```

To confirm a dependency actually left the initial graph, grep the *initial* chunks for a signature
unique to it, then confirm it still exists in some async chunk so the feature is not broken.

**Be honest about the delta.** Removing three libraries from a shared chunk here saved ~18 KB gz, not
the ~42 KB the chunk weighed, because the rest of that chunk survived as a new one. Report the
measured before/after total, not the size of what you removed.

---

## A/B a third party

Temporarily disable the injection, rebuild, serve, and run the **same** trace and insights. Compare
`ThirdParties` main-thread time and transfer size, plus request and origin counts:

```js
const r = performance.getEntriesByType('resource');
const self = location.host;
const hosts = new Set();
let third = 0;
r.forEach((x) => { if (x.name.startsWith('data:')) return;
  const h = new URL(x.name).host; if (h !== self) { hosts.add(h); third++; } });
({ requests: r.length, thirdPartyRequests: third, thirdPartyOrigins: hosts.size, origins: [...hosts].sort() });
```

`transferSize` is 0 for cross-origin responses without `Timing-Allow-Origin`, so take **bytes** from
the trace's `ThirdParties` insight and use resource timing only for counts.

Mark the experiment clearly in the code as temporary and revert it; in this repo it was committed by
mistake and then had to be reverted separately.

---

## Diff CMS content semantically

Formatting churn in `.deco/blocks/*.json` can look catastrophic. Compare parsed JSON instead:

```python
import subprocess, json
F = '.deco/blocks/<file>.json'
load = lambda ref: json.loads(subprocess.run(['git','show',f'{ref}:{F}'],capture_output=True,text=True).stdout)
base, head = load('<base-ref>'), load('HEAD')

def diffs(a, b, path=''):
    out = []
    if type(a) is not type(b): return [(path, a, b)]
    if isinstance(a, dict):
        for k in set(a) | set(b):
            if k not in a: out.append((path+'.'+k, '<absent in base>', b[k]))
            elif k not in b: out.append((path+'.'+k, a[k], '<REMOVED>'))
            else: out += diffs(a[k], b[k], path+'.'+k)
    elif isinstance(a, list):
        if len(a) != len(b): out.append((path+' (length)', len(a), len(b)))
        for i, (x, y) in enumerate(zip(a, b)): out += diffs(x, y, f'{path}[{i}]')
    elif a != b: out.append((path, a, b))
    return out

for p, a, b in diffs(base, head): print(p, repr(a)[:60], '->', repr(b)[:60])
```

A ~1,900-line textual diff resolved to exactly two boolean changes this way.

**For a parser or registry change, prove it against the whole corpus**: walk every string in every
block, run the old and new implementations, and count divergences. 25,194 strings across 551 blocks
with zero divergences is a real safety claim; spot-checking one page is not.
