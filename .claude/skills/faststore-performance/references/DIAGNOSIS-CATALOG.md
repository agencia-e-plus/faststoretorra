# Diagnosis catalog — root causes proven in this stack

Each entry is a cause that was **measured**, not suspected. Numbers come from Chrome DevTools traces
on the Torra storefront (mobile 412×823, Slow 4G, CPU 4×) and from production PageSpeed samples.

Use this to shortcut diagnosis, but still attribute the symptom to a node or request first — several
of these look alike from the outside.

## Contents

- [LCP: preload rendered in the body](#lcp-preload-rendered-in-the-body)
- [LCP: bandwidth contention on a cross-origin image](#lcp-bandwidth-contention-on-a-cross-origin-image)
- [CLS: `mx-auto` collapsing a flex item](#cls-mx-auto-collapsing-a-flex-item)
- [CLS: URL matchers empty during SSR](#cls-url-matchers-empty-during-ssr)
- [CLS: viewport measured in JS drives layout](#cls-viewport-measured-in-js-drives-layout)
- [CLS: `duration-*` without `transition-*`](#cls-duration--without-transition-)
- [CLS: lazy-section placeholder height mismatch](#cls-lazy-section-placeholder-height-mismatch)
- [TBT / bytes: static section registry](#tbt--bytes-static-section-registry)
- [FCP: render-blocking stylesheets](#fcp-render-blocking-stylesheets)
- [Bytes: monolithic icon sprite](#bytes-monolithic-icon-sprite)
- [TBT: third-party / GTM](#tbt-third-party--gtm)
- [Smaller confirmed items](#smaller-confirmed-items)

---

## LCP: preload rendered in the body

**Symptom.** LCP resource load delay is huge (595 ms, 57% of LCP) while the image itself downloads
in under a millisecond.

**Cause.** The section emitted its `<link rel="preload" as="image">` inline where it renders, which
put it **211 KB into the `<body>`**, behind a 208 KB server-rendered mega-menu (1,068 elements, 565
links). The preload scanner only reaches it after tokenizing all of that. React 18 does **not** hoist
`<link>` into `<head>` — that behaviour is React 19.

**Fix.** Wrap the hints in `Head` from `next/head`, which Next merges into the document head during
SSR. This is a deliberate exception to "avoid Next APIs directly": `@faststore/core` itself uses
`next/head` in its own pages, and the only other head extension point (`WebFonts`, rendered from
`_document`) cannot see page content, so it cannot know which image is the hero.

Derive the dedupe `key` from the image URL. `next/head` dedupes by `key` and the **last** occurrence
wins, so a fixed key lets a second slider on the same page overwrite the hero's preload.

**Verified by.** The preload moved from 211 KB to 2.6 KB (inside `<head>`), and the image became
`initiatorType: "link"` in the first batch of requests alongside the CSS.

**Watch out.** Making a below-fold slider server-rendered can hand its first slide an eager load that
competes with the hero. Gate eager loading on the section actually being the preload target
(`isFirst && preload`), not on `isFirst` alone.

---

## LCP: bandwidth contention on a cross-origin image

**Symptom.** Load *duration* — not delay — is thousands of milliseconds for a small, well-cached
image.

**Cause.** On a cold throttled connection the 33 KB AVIF hero took **2,261 ms** because ~425 KB gz of
first-party JS + CSS was saturating the link in that window. The image is served from a different
origin, so it opens a separate connection and `fetchpriority` cannot arbitrate across origins.

**Fix.** There is no priority trick here — the lever is sending fewer bytes on the critical path. See
the registry, CSS, and sprite entries below.

---

## CLS: `mx-auto` collapsing a flex item

**Symptom.** A container and its children grow in steps as images load (measured 24 px → 694 px →
1,154 px wide).

**Cause.** `mx-auto` on a flex item inside a `flex-col` parent removes the effective
`align-items: stretch`, so the element shrink-wraps its content instead of filling the row. When its
children are sized in **percentages of that same element** (e.g. `width: calc(25% - 6px)`), the
percentages resolve against a collapsed box until the images give it intrinsic size.

**Fix.** Add `w-full` so the container has a definite width from first paint.

**Verified by.** Settled layout identical before and after (283 px per item in both mosaics), so it
is a no-op visually and only changes the loading transient.

---

## CLS: URL matchers empty during SSR

**Symptom.** A section is present in the live DOM but **absent from the server HTML**, and appears a
few seconds in — inserting its full height inside the fold.

**Cause.** `useMatcherContext` initialised `currentUrl` to `''` to keep hydration aligned with the
server, refreshing it only after mount. Any section whose CMS items carry a `url` matcher therefore
evaluated to zero matches on the server, hit its `if (!images.length) return null`, and was inserted
only after the effect ran. On the Torra home this dropped a 327 px `BannerMosaic` into the viewport.

**Fix.** Take the path from the router (`useRouter().asPath`, split off query/hash), which is already
the concrete path during SSR of `getStaticProps` pages. Keep the client value in state that only
overrides *after* mount, so the first client render still matches the server and hydration stays
clean; a `popstate` listener keeps client-side navigation correct.

**Measured effect.** Desktop CLS **0.0996 → 0.0119** (−88%), mobile **0.0314 → 0.0151** (−52%).

**Bonus.** URL-matched content is now in the server HTML, so crawlers can see it. Previously it was
invisible to them.

---

## CLS: viewport measured in JS drives layout

**Symptom.** Element widths or paddings change once shortly after hydration (e.g. content box 344 px
→ 412 px).

**Cause.** A section holds the viewport in state with a desktop default (`useState(1024)`) and derives
padding, item width, and item count from it. The server therefore always renders the desktop layout,
and the first client effect switches it to mobile.

**Fix direction.** Drive the breakpoint-dependent values from CSS instead of measured JS — emit the
per-breakpoint values as custom properties in a per-instance `<style>` with media queries. The
`BannerSlider` in this repo already uses that pattern for its aspect ratio, so it is consistent with
the codebase. Note that values feeding **DOM structure** (how many dots to render) cannot be solved
by CSS alone and need separate thought.

**Status.** Identified and quantified (~0.015 on mobile), not yet implemented.

---

## CLS: `duration-*` without `transition-*`

**Symptom.** A layout property animates and the CLS culprit insight reports a non-composited
animation of `width` with `TARGET_HAS_INVALID_COMPOSITING_STATE`.

**Cause.** Tailwind's `duration-300` sets only `transition-duration`. With no `transition-property`
class, the property stays at its CSS **initial value, `all`** — so width transitions get animated,
forcing layout every frame and nudging siblings.

**Fix.** Scope the transition, e.g. `transition-colors duration-300`, so only paint properties
animate.

**Important non-finding.** `transition-property: all` showing up in computed styles across the whole
document is **not** a bug — it is the CSS initial value and is inert while `transition-duration` is
`0s`. Filter by duration before drawing conclusions; treating it as a global bug sent this
investigation down a false path.

---

## CLS: lazy-section placeholder height mismatch

**Cause.** `@faststore/core` wraps any section without `skipLazyLoadingSection` in a
`ViewportObserver` that renders an empty **823 px** placeholder and only mounts the real content when
the observer fires or `useTTI` declares interactivity — and `useTTI` needs **5 s with no long task**,
which each long task resets. When the real section is shorter than 823 px, the swap collapses the page.

**Fix direction.** Make sections near the fold eager (`skipLazyLoadingSection: true`) so they ship in
the SSR HTML, and keep only far-below content lazy. Editing this flag means editing
`.deco/blocks/*.json`, which is **local content committed to the branch** — it is not a CMS push, but
say so explicitly before doing it.

**Caution.** Splitting an already-lazy section into its own chunk can make this worse: core removed a
placeholder before the module arrived, leaving a 202 ms empty gap and layout-shift entries of 1.0 and
0.704. If a section is split, give it a loading fallback that occupies the same space.

---

## TBT / bytes: static section registry

**Cause.** `src/components/index.tsx` statically imported every section — including PDP, PLP,
institutional and dashboard sections — so every page downloaded and parsed the whole registry in one
large initial chunk. The core also forces `maxInitialRequests = 1`, which concentrates it further.

**Fix.** Explicit `next/dynamic` imports for registry entries not used by the current home/global
sections, keeping SSR enabled and registration keys unchanged.

**Measured effect.** −254,903 raw / **−54,568 gz** bytes of initial JavaScript (−15.8%).

---

## FCP: render-blocking stylesheets

**Cause.** Four `<link rel="stylesheet">` in `<head>` totalling ~663 KB raw / ~82 KB gz, containing
the full Tailwind + daisyUI output plus core CSS modules, all blocking first paint.

**Fix.** Enable the Next Pages Router `optimizeCss` postprocessor (via a version-bound
`@faststore/core` patch plus a `critters`→`beasties` alias) so document-matching rules are inlined and
the full stylesheets are deferred with `<noscript>` fallbacks.

**Measured effect.** Active blocking stylesheets **4 → 0**, ~56 KB of inline critical CSS, HTML
382 KB → ~437 KB raw.

**Verification trap.** Counting `<link rel="stylesheet">` in the HTML overstates the result: each
sheet appears twice, once deferred (`media="print" onload="this.media='all'"`) and once inside a
`<noscript>` fallback. Count the `<noscript>` blocks to know how many are genuinely deferred.

**Note.** Roughly 77 KB of the Tailwind output is daisyUI components emitted purely from scanner
false positives — ordinary identifiers like `diff`, `list`, `table`, `filter`, `link`, `footer`,
`range`, `steps`, `toggle`, `menu` in TS/TSX. Not yet addressed.

---

## Bytes: monolithic icon sprite

**Cause.** `Icon` referenced a single external sprite via `<use href="/sprites.svg#id">`, so every
page fetched the whole catalogue — **147,285 encoded bytes** on the home — including payment,
dashboard and legacy artwork it never rendered.

**Fix.** Generate `sprites-ui.svg` for icon names found as literals in component code and local CMS
blocks, `sprites-extra.svg` for the rest, and select the file from generated metadata. Keep the full
`sprites.svg` byte-for-byte for cached pages and direct references.

**Measured effect.** Home sprite transfer **147,285 → 79,723 bytes**.

**Verify by symbol count, not by eye:** the two split files must together contain exactly the symbol
count of the original (112 + 62 = 174 here), every accepted icon name must resolve to a file that
actually contains it, and every icon name coming from CMS content must resolve too.

---

## TBT: third-party / GTM

**A/B measured** by temporarily disabling the GTM injection and re-running the same trace:

| | with GTM | without GTM |
| --- | --- | --- |
| LCP | 900 ms | 920 ms (**unchanged**) |
| Third-party main thread | ~859 ms | ~128 ms (**−731 ms, −85%**) |
| Third-party bytes | ~3.1 MB | ~957 kB (**−2.1 MB, −69%**) |
| Requests / origins | 114 / ~35 | 82 / **9** |

**Conclusion that matters.** The container costs ~494 ms of main thread and ~1.7 MB on its own and
pulls in roughly 38 ad/martech vendors — but because the loader is deferred behind `load` +
`requestIdleCallback`, **it does not affect LCP at all**. Its cost is TBT, interactivity, and the
visitor's data. Do not propose GTM changes as an LCP fix; frame them as TBT/data, and note that the
decision belongs to whoever owns the container, not to the storefront code.

The `ForcedReflow` and `NetworkDependencyTree` insights disappeared from the trace without GTM, so the
container also contributes forced reflows and a long critical request chain.

**Partytown is not an option here** — it breaks GTM's event detection and its connection to GTP.
Note also that when `analytics.gtmContainerId` is `null`, Partytown still boots a worker and service
worker for a single VTEX script, with `dataLayer.push` not forwarded.

---

## Smaller confirmed items

- **Duplicate resource hints.** Six `preconnect` entries (above the recommended four), with
  `decoims.com` and the VTEX assets host each emitted twice, plus `dns-prefetch` duplicating hosts
  that already had `preconnect` (which resolves DNS anyway). Reduced to four.
- **Duplicated critical CSS.** `CRITICAL_LAYOUT_CSS` was inlined both in `<head>` via `WebFonts` and
  again in the body via `Header`. The body copy was a no-op fallback.
- **Timers on CSS-hidden carousels.** The alert carousel renders both a mobile and a desktop track and
  mounted a slider on each, so the hidden one kept an `IntersectionObserver` and a 5 s `setInterval`
  running `getBoundingClientRect()` and `scrollTo()` on a `display:none` subtree forever. Fixed with
  an `enabled` prop on `SliderJS` gated by `matchMedia`, keeping both tracks in the SSR markup so
  hydration and SEO are untouched.
- **Forced layout in the slider.** `SliderJS.goToItem` read `offsetLeft` right after writing
  attributes. Reading geometry before the writes removed 101 forced reads on one route sample.
- **Selector-less store subscriptions.** `GlobalConfig` wrote the whole store in a mount effect while
  many consumers subscribed without a selector, so one write re-rendered a wide set of components.
  Fixed with `memo` plus selector-based subscription.
- **Fonts.** Lato comes from Google Fonts with a non-blocking `media="print"` swap, so it does not
  block FCP, but the swap changes text widths and produces the residual CLS (~0.008 on desktop, in
  the mega-menu). Eliminating it needs metric-matched fallbacks (`size-adjust`) or self-hosting. Not
  yet done.
