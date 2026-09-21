---
name: faststore-performance
description: "Diagnose and fix Core Web Vitals (LCP, CLS, TBT, FCP, Speed Index) in a VTEX FastStore v4 storefront, using Chrome DevTools traces as evidence. Load this whenever the task touches PageSpeed/Lighthouse scores, a slow or jumpy page, layout shift, a big JS or CSS bundle, render-blocking resources, third-party/GTM weight, image or font loading, hydration-time reflow, or someone asks to 'make the store faster' — even if they don't name a metric. Also load it BEFORE proposing any performance fix, because it records which optimizations were already measured and REJECTED as regressions, so they are not retried."
---

# FastStore performance — diagnose from evidence, not intuition

Performance work on this stack fails in a specific way: the obvious cause is usually wrong, and a
single measurement is usually noise. This skill exists because a full diagnosis cycle on the Torra
storefront produced four incorrect hypotheses before the real cause of CLS turned up, and two
"obvious wins" turned out to be measured regressions.

So the discipline matters more than the fix list. Work in this order:

1. **Measure first, with a method that can be repeated.** See `references/MEASUREMENT-RECIPES.md`.
2. **Attribute the problem to a specific DOM node or request**, not to a component you suspect.
3. **Check the catalog before theorizing** — `references/DIAGNOSIS-CATALOG.md` has the root causes
   already found in this stack, with the numbers that proved them.
4. **Check the rejected list before proposing** — `references/REJECTED-OPTIMIZATIONS.md` records
   changes that were implemented, measured, and reverted. Re-proposing them wastes a cycle and can
   ship a regression.
5. **Verify the mechanism, then the metric.** They are different claims (see below).

---

## The measurement rules that prevent false conclusions

**A single PageSpeed sample means nothing on this store.** Five control runs against the *identical*
deployed build scored 43 / 37 / 51 / 47 / 54 — median 47, range 37–54. The CPU benchmark index in
those same reports ranged ~497–1,036 under identical settings. Report a **median of at least 3
samples**, and never attribute a score change to one source edit from one run.

**A local trace cannot validate an LCP timing improvement.** `localhost` has no network latency for
first-party assets and the cache is usually warm, so LCP collapses to a number that says nothing
about production. What a local trace *can* prove is the **mechanism** — for example that the LCP
image is now fetched by a preload (`initiatorType: "link"`) in the first batch of requests instead
of being discovered by the parser. Claim the mechanism locally; claim the metric only from repeated
production-like samples.

**Separate the two claims explicitly when reporting.** "The preload now fires first" is verified.
"LCP improved" is not, until the medians say so. Conflating them is the single easiest way to
mislead a stakeholder.

**Watch out for throttling that silently did not apply.** `performance_start_trace` prints
`CPU throttling: none / Network throttling: none` in its summary even when `emulate` was configured.
Use TTFB as the tell: a few milliseconds means no throttling (or a 304 from cache), not a fast server.

---

## Reading an LCP breakdown

The four subparts sum to LCP with no gaps: **TTFB → resource load delay → resource load duration →
element render delay**. The two "delay" parts should be near zero; when they dominate, the problem
is *discovery* or *main thread*, not the asset.

This matters because the instinct is to compress the image. On this storefront the hero was a 33 KB
AVIF served from a CDN with `cache-control: immutable` that downloaded in **0.3 ms** — while
**98% of LCP was delay**. Optimizing the image would have changed nothing.

Two distinct causes produce a large **load delay**:

- **Late discovery.** The preload `<link>` sat 211 KB deep in the `<body>`, after a 208 KB
  server-rendered mega-menu, so the preload scanner reached it late. React 18 does not hoist `<link>`
  to `<head>` (that is React 19), so a section that renders hints inline leaves them in the body.
- **Bandwidth contention.** On a cold, throttled connection the same 33 KB image took **2,261 ms**
  because ~425 KB gz of first-party JS + CSS was saturating the connection in that window. The image
  is on a different origin, so it uses a separate connection and `fetchpriority` cannot arbitrate
  between them. The only lever there is sending fewer bytes.

A large **render delay** points at main-thread contention: hydration of a large initial chunk,
render-blocking stylesheets, or a burst of sections mounting at once.

---

## Attributing CLS to real nodes

Guessing at CLS is where the wasted cycles happen. Capture the shifts with their source nodes — the
recipe is in `references/MEASUREMENT-RECIPES.md` — and then read them carefully:

- **Instrument by element `id`, not by index.** Section indices move as lazy sections mount, so an
  index-keyed snapshot silently compares different elements between samples. This produced a
  completely wrong conclusion until it was redone by id.
- **`currentRect: 0x0` does not necessarily mean the node unmounted.** It also happens when
  something above grew and pushed the element out of the viewport. Check whether the element's `y`
  moved before concluding it was removed.
- **A source that moves but keeps its size is being pushed**, not resized — the culprit is above it.
- **Width changing while height stays fixed is usually a font swap**, and it is small. Height or
  structural changes are where the score actually lives.
- **Compare the server HTML against the live DOM.** An element present in the DOM but absent from
  the SSR HTML was inserted by the client — that is a hydration-time insertion, and if it lands
  inside the fold it is expensive. This is how the largest CLS source on the Torra home was found.

---

## FastStore-specific verification gates

- **`bun run build` is the real gate**, because it is what the WebOps CI runs. A green dev server
  with a red production build still breaks the deploy — the production type-check is stricter.
- **Know the test baseline before judging failures.** On this repo `bun test src scripts/deco
  scripts/generate-icons.test.ts` has long-standing failures in the Deco adapter suite (obsolete page
  counts and a removed home `BannerShelf`). Compare against that baseline instead of treating them as
  new regressions.
- **Local-only server noise that is not yours:** `StoreProduct.customProperties defined in resolvers,
  but not in schema` (BFF schema mismatch) and `Deco CMS adapter: 404 not found (slug X)` (the local
  `.deco/blocks` has no content for that route). Both predate any performance change here and cause
  local 500s on routes such as a PLP. Confirm against a pre-change build before blaming your diff.
- **Never edit `.faststore/`** — it is regenerated on every build.
- **Prettier reformatting a `.deco/blocks/*.json` is not content loss.** A two-boolean change showed
  up as a ~1,900-line diff. Compare the *parsed* JSON to see the real delta before worrying; the
  recipe is in the measurement reference.

---

## Content safety when touching CMS-backed sections

Performance changes often touch sections that render CMS content, so two checks are worth running
before claiming a change is safe:

- **Content lives in `.deco/blocks/` in the repo** and is baked into the build by
  `scripts/deco/build-runtime.ts`. It is not read from the remote Control Plane at runtime. The real
  risk to client content is therefore **branch divergence**, not your code: deploying a branch whose
  blocks are older than someone's edits reverts them. Before merging or deploying, check
  `git log --oneline HEAD..origin/main -- .deco/blocks/`.
- **Prove a parser or registry change against the whole corpus, not a sample.** When a component
  that interprets CMS content changes (rich text, icon names, section keys), run the old and new
  implementations over every string in `.deco/blocks/*.json` and diff the outputs. On a rich-text
  split this compared 25,194 strings across 551 blocks and confirmed identical output, which is a
  much stronger claim than spot-checking a page.

---

## Where to look next

| File | Read it when |
| --- | --- |
| `references/MEASUREMENT-RECIPES.md` | Setting up a trace, capturing CLS attribution, checking preload position, comparing SSR vs DOM, diffing CMS content |
| `references/DIAGNOSIS-CATALOG.md` | You have a symptom and want the causes already proven in this stack, with their fixes and measured effect |
| `references/REJECTED-OPTIMIZATIONS.md` | **Before proposing any optimization** — these were built, measured, and reverted |

Related skills: `faststore-storefront` for the coding rules and extension points,
`faststore-datalayer-analytics` when a change touches a section that emits events.
