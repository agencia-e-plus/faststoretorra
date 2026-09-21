# Rejected optimizations — built, measured, reverted

Read this before proposing a performance change. Everything below looks sensible on paper, was
actually implemented on this storefront, and was then **reverted because measurement showed a
regression or a broken behaviour contract**. Re-proposing one of these costs a cycle and can ship a
regression that a bundle-size argument will happily justify.

The pattern worth internalising: **a delivery win is not a performance win.** Several of these
genuinely removed bytes from the initial bundle and still made the experience worse, because they
moved work onto a user interaction or broke a rendering guarantee.

---

## Lazy-loading the Algolia SDK

**The idea.** `algoliasearch/lite` sat in the initial bundle before anyone searched. Both callers of
`getAlgoliaSearchClient` were already async, so load it on demand with a cached import promise.

**Why it seemed safe.** Delivery improved, configuration guards and request semantics were preserved,
a failed initialisation cleared the promise so a later call could retry, and the dependency version
was unchanged.

**Why it was rejected.** A cold-search check with Algolia actually enabled (4× CPU, 150 ms latency,
~200 kB/s) measured the time from focus to enriched results:

| | control | lazy SDK |
| --- | --- | --- |
| run 1 | 1,908 ms | **9,635 ms** |
| run 2 | 1,556 ms | **2,243 ms** |

The SDK request starts ~290 ms after focus and takes 564–2,718 ms before the Algolia query can even
begin. All that to save **3,882 gz bytes**, with no demonstrated PageSpeed benefit attributable to the
saving.

**Note for whoever reads this next.** Two people arrived at this optimization independently, and the
second one could not reproduce the problem locally because `NEXT_PUBLIC_ALGOLIA_*` is absent in local
builds — `isAlgoliaConfigured()` returns false and the dynamic import never fires. If you cannot
exercise a code path locally, that is a reason to be more cautious, not less.

**Verdict.** Keep the static import. Search is on the interaction path; a serial round-trip there is
far more expensive than the bytes.

---

## Deferring closed drawer portals

**The idea.** 17 closed drawers, including nested subtrees, are moved to `document.body` after
hydration — 32 removal occurrences at startup. Keep the closed SSR markup in place until first use,
then retain the portal.

**Why it was rejected.** It did reduce startup removals to zero on both mobile and desktop, but it
broke behaviour and then interactivity:

- The first implementation inserted an already-open portal and skipped the opening CSS transition
  (zero translated frames versus 19 in the control).
- A revision that established the closed style before opening preserved the animation, but made
  mobile interaction slower: first menu click **208 → 472 ms**, first submenu **40 → 96 ms**, keyboard
  menu reopening **176 → 320 ms**. Desktop cart opening improved, but not enough to offset it.

**Verdict.** Do not move startup work into the first real interaction. A better startup score that
costs 264 ms on the first tap is a worse product.

---

## Wrapping the Header in Suspense for selective hydration

**The idea.** React 18 documents selective hydration of completed Suspense boundaries, so wrapping
only the eager Header adapter in a plain `Suspense` (no lazy import, no artificial delay, no SSR
opt-out) might let React hydrate it in a separate task while keeping its complete initial markup.

**Why it was rejected.** The build and type-check passed and the server HTML matched the control, but
the first ordinary browser check emitted **React error #421** and **replaced the server-rendered
Header section** — an update arrived before the boundary finished hydrating, so React switched to
client rendering. In the paired control the same Header DOM node survived with zero errors.

**Verdict.** Server markup being discarded is a hard fail; no timing measurement was even run on it.
React 18 supporting a feature does not mean a new boundary is compatible with an existing
store/provider lifecycle — verify server-node preservation before benchmarking.

---

## Splitting all three already-lazy home sections

**The idea.** `ProductShelf`, `BannerNewsCarrousel` and `Newsletter` already render as viewport
placeholders, yet their modules stayed in the eager registry. Split all three with `next/dynamic`.

**Why it was rejected as a set.** It removed 47,916 raw / 12,654 gz bytes, but a cold fast-scroll
check exposed a regression: core removed the newsletter's 823 px placeholder **before its module
arrived**, leaving a 202 ms empty interval, with observed layout-shift entries of **1.0 and 0.704**
versus the control's single 0.295 transition.

**What was kept instead.** Only `ProductShelf` was split, using its existing `<Loader />` as the
module-loading fallback so the placeholder is replaced in the same update. That preserved the loading
state and still removed 36,533 raw / 10,622 gz bytes.

**Verdict.** When splitting a lazily-rendered section, it needs a fallback that occupies the same
space, otherwise the split trades bytes for a large shift.

---

## Partytown for GTM

**Why it is not an option here.** It disrupts GTM loading — events are not detected and the
connection to GTP breaks. This was a product decision from the team that owns the container, not a
measurement, and it stands.

**Related observation worth knowing.** With `analytics.gtmContainerId` set to `null`, `dataLayer.push`
is not forwarded, yet Partytown still boots a worker plus a service worker to run a single VTEX
script. That is overhead for no benefit, but changing it was out of scope.

---

## Treating GTM removal as an LCP fix

**Not a code change, but a recurring wrong conclusion.** Removing GTM cuts ~2.1 MB and ~731 ms of
main-thread work, which makes it look like the biggest lever on the page. It is not an LCP lever:
measured LCP was **900 ms with GTM and 920 ms without** — unchanged — because the loader is deferred
behind `load` + `requestIdleCallback`.

**Verdict.** Frame third-party work as TBT, interactivity and data cost. Framing it as an LCP fix
sets a false expectation and hands the container owner a claim that the next measurement will
contradict.
