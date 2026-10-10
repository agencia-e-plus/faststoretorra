# Parity harness

Deterministic pixel and snapshot baseline of the store, so the Deco v8 port
can be shown to render the same pixels with the same features. It is the
faststore-fila / storefront-tanstack harness design: Playwright (Chromium)
plus pixelmatch at threshold 0 with `includeAA` (every differing pixel
counts), and a server-side record/replay of every upstream call the Next.js
server makes, at build time and at runtime.

The harness is a self-contained package in `parity/` with its own
dependencies (`parity/package.json`, `parity/bun.lock`), so the store's
`package.json` and the `yarn.lock` WebOps builds from are untouched.
Everything it records or produces is gitignored: `parity/node_modules/`,
`parity/baseline/`, `parity/runs/`, `parity/.build/`, `parity/.server.log`.
Only the code, `pages.json` and this README are committed.

## Run it

```sh
bun install --frozen-lockfile              # the store, from the repo root
(cd parity && bun install --frozen-lockfile)
(cd parity && npx playwright install chromium)   # once; playwright is pinned to 1.59.0

node parity/run.mjs record                 # build per clock, record fixtures, write parity/baseline/
node parity/run.mjs compare --label run1   # serve the parity builds in replay mode, diff against the baseline
```

- `record` always rebuilds. For each clock in `pages.json` `clocks`, the
  store build runs with the upstream proxy in record mode (fetches land under
  the case `build~<clock>`), then `next start` serves every case of that
  clock: a live pass that records server-side upstream calls and per-case
  browser HARs. Then a replay pass writes the baseline. The baseline is
  itself a replayed run, under exactly the conditions `compare` uses.
- `compare` reuses the parity builds (`parity/.build/<clock>/`); `--rebuild`
  forces new ones (replaying the `build~<clock>` recordings).
- Flags: `--only a,b` (case-id substrings), `--clock <name>`, `--label`,
  `--rebuild`, `--upstream-passthrough` (send unrecorded server-side calls to
  the live upstream instead of HTTP 599), `--strict` (fail on any pending
  approval), `--strict-upstream` (fail on any unrecorded server-side call),
  `--target <url>` (compare a site served elsewhere; one clock at a time).
- Authoring aids, never touching the baseline:
    - `node parity/run.mjs build [--clock c]` builds one clock.
    - `node parity/run.mjs probe --only <ids> [--clock c]` runs cases live into `parity/runs/probe/`.
    - `node parity/run.mjs promote --label <run> [--only ids]` replaces the
      baseline screenshots/snapshots of the cases in a compare run with that
      run's (recordings and HARs kept; listed in `meta.json` `promotedFrom`).
    - `node parity/run.mjs serve [--clock c] [--replay]` serves a parity build at
      `http://localhost:4673` against a live recording proxy (or the baseline
      recordings) until Ctrl-C.
    - `node parity/run.mjs recompare --label <run>` re-diffs an existing compare
      run's captures against the current baseline and compare-time rules
      (`thirdParty.ignore`, approvals) without a browser or server.
    - `promote` only from a **full** compare run: the Next server's in-memory
      caches make a `--only` run render some cases differently from a full one.

A record takes about 2.5 hours on an M-series Mac (two builds and two passes
of 170 cases); a compare about 55 minutes. On macOS the run holds a
`caffeinate -i -s` assertion for its lifetime. Run long commands in the
background (`nohup node parity/run.mjs compare --label x > parity/runs/x.log 2>&1 &`)
and follow the log. Compare output goes to `parity/runs/<label>/`: `actual/`,
`diff/`, `summary.json`, `summary.md`; it exits non-zero on any pixel, size or
snapshot difference, any missing capture and any forbidden upstream call.

A browser that dies mid-case is relaunched and the case retried once. Each
attempt also has a deadline (`PARITY_CASE_DEADLINE_MS`, default 10 min; the
slowest case takes about 3 min live): on a memory-starved Linux host a renderer
vanished mid-case twice and Playwright then waited forever with no timer
pending. Past the deadline the harness kills its Chromium and takes the same
relaunch-and-retry path.

On a host with little memory per job (about 2 GB for the whole process tree),
run with smaller heaps and a single Next build worker, e.g.
`NODE_OPTIONS="--max-old-space-size=800 --import <file that makes os.cpus() report 2>" node --max-old-space-size=384 parity/run.mjs record`;
the tree then peaks at about 1.6 GB (PSS) in the build and 1.5 GB in the capture
passes. The diff phase decodes three full-page bitmaps per screenshot; pngjs
objects stay referenced from next-tick work, so each case yields to the event
loop and forces a GC (a synchronous loop passed 1.8 GB).

## How the store is built and served (`parity/lib/server.mjs`)

- **Build** = the store's `bun run build`, step by step: `patch-package
--error-on-fail`, `node scripts/deco/build-runtime.ts` (vendored Deco
  runtime, decofile, redirect table, skip-lazy defaults), then `faststore
build` (generates `.faststore/` and runs `next build --webpack` in it).
  Every step runs with `NODE_OPTIONS=--require parity/runtime/node-shim.cjs`.
- **Case-colliding saved blocks** (historical: only the v7 baseline commit
  has the pair; v8 deleted the unreferenced block and `build-runtime.ts`
  refuses such a pair, so on v8 this step is a no-op). Two saved blocks differ only by letter
  case (`Mosaicos%20-%20Dia%20das%20Criancas.json` and `...criancas.json`).
  A case-insensitive disk (macOS default) holds one file, so
  `build-runtime.ts` bundles one block under one of the names and the
  references to the other no longer resolve: on macOS the children's-day
  mosaic disappears from `/dia-das-criancas` and the PLPs, while production
  (Linux) renders it. Between `build-runtime.ts` and `faststore build` the
  harness rewrites `src/server/vendor/deco-blocks.json` (gitignored) from the
  disk files plus, for every case-colliding name, the blob in the git index,
  with the same key order and formatting. The baseline is therefore what a
  Linux build serves. The build marker lists the names it restored.
- **Serve** = `next start` with cwd `.faststore/` (what `faststore start`
  serves). The cwd matters: `@faststore/core` loads its GraphQL typeDefs from
  `${process.cwd()}/@generated`; from the repo root the store's schema
  extensions are missing and every product query fails.
- **Clocks.** The content is date-gated (banner/mosaic/seal `start`/`end`
  windows), and SSG bakes the build-time clock into the pages, so each clock
  has its own build: `campaign` (2026-10-09T15:00Z, inside the children's-day
  campaign) and `post` (2026-10-14T15:00Z, after every window that closes on
  2026-10-12/13). Cases run at `campaign` unless they list `clocks`; a
  non-primary clock suffixes the id (`home~post@mobile`).
- **ISR reset.** Right after each build, `.faststore/.next` is copied to
  `parity/.build/<clock>/next-pristine`; every start restores it (APFS
  copy-on-write clone on macOS, rsync elsewhere), so each run starts from the
  build output, like a fresh deploy.
- **Env** (`pages.json` `siteEnv`): Algolia keys, VTEX app key/token, the
  redirect-CSV overrides and the preview settings are pinned, so a
  developer shell never changes a recording or the render. The harness never
  reads `vtex.env` or any `.env` file.
- **Draft stub.** `parity/lib/draft-stub.mjs` answers the draft pointer on
  `localhost:4681` the way the Studio's `…/changes` does: only the blocks
  `pages.json` `draft.edits` touch (the build's published blocks with those
  edits). The `CMS` block's `preview.hosts` lists `localhost` (the parity
  origin), and the default preview API domains (`.decocms.com` and the
  loopback hosts; `pages.json` pins `DECO_PREVIEW_API_DOMAINS` empty) admit
  the stub as a draft pointer host, so
  `?__draft=` is exercised end to end without Studio.
  Observed on the v7 build: under `next start` the draft is **inert**. The
  store patched `next/dist/server/api-utils/node/try-get-preview-data`, but
  Next 16's pages runtimes (`next/dist/compiled/next-server/pages.runtime.{dev,prod}.js`)
  carry their own copy of `tryGetPreviewData`, so the patch never ran: no
  draft cookie, the ISR cache answered (`x-nextjs-cache: HIT`) and the
  published content rendered. The baseline records that. On v8,
  `scripts/patch-next-preview-hook.cjs` adds a hook to both runtimes, so the
  draft cases render the draft: an approved difference (`pages.json`
  `approvals`), and the `draft-preview` case asserts the response is not an
  ISR cache hit.

## What is captured (`parity/pages.json`)

- **pages × viewports × clocks.** Mobile 390×844 (iPhone UA, touch) and
  desktop 1440×900, DPR 1. Each page gets a full-page PNG and a snapshot JSON:
  HTTP status and headers (minus volatile ones), the SEO `<head>`, JSON-LD
  and third-party `<script src>` list from the SSR HTML and from the hydrated
  DOM, the final URL, the sorted set of completed third-party requests
  (images by origin only), and the handoff contract for pages that leave the
  origin (`serverRedirects` / `externalNavigations` / `handoff`).
- **flows × viewports.** Steps: `goto`, `click`, `fill`, `type`, `press`,
  `key`, `select`, `check`, `hover`, `wheel`, `scrollTo`, `waitFor`,
  `waitForHidden`, `waitForURL`, `waitForResponse`, `settle`, `capture`,
  `url`, `attr`, `text`, `count`.
- **texts.** Raw responses, no redirects followed.

The app origin is replaced with `{origin}` in every snapshot.

### Manifest

| Area                                            | Cases                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                                            | `home` (both clocks)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| PLP (VTEX catalog through the CMS PLP template) | department `/infantil` (the case-colliding mosaic) and `/feminino` (both clocks), category `/feminino/blusas`, subcategory, brand `/3-palavrinhas`, mixed-case path `/acessorios/Feminino`, sorted `?sort=price_asc`, page 2, filtered (FastStore facets URL), legacy numeric collection `/5830` (synthetic cluster page)                                                                                                                                                                                                                                  |
| CMS listing landings                            | cluster PLP `/basicos`, campaign PLP `/adidas`, `/novidades` (paged SearchResult + mosaic), `/outlet` (multivariate flags, both clocks), `/livelo`, `/ferias-de-julho`                                                                                                                                                                                                                                                                                                                                                                                     |
| Search                                          | `/s?q=camiseta`, sorted, empty result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| PDP                                             | variants with sold-out sizes (both clocks), `?skuId=`, not found                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| CMS landings / institutional                    | `/dia-das-criancas` (both clocks), its rules page, `/sacolinha-solidaria`, `/cashback-torra` (empty SeoV2), `/clube-torra`, `/clique-e-retire`, two coupon galleries, `/live-shop`, `/live-shop-videos`, `/mundo-torra`, `/app-torra`, `/black-friday-lojas-torra`, `/tendencias-de-moda`, `/encontre-uma-loja` (store locator), `/grupo-whatsapp`, `/termo-de-uso`, `/relatorio-de-transparencia`, five `/institucional/*` pages, noindex pages (`/dashboard/seals`, `/product-view-analysis`), iframe pages (`/entrar`, `/minha-conta`, `/meus-pedidos`) |
| Framework routes / errors                       | `/login`, `/checkout`, `/pvt/account` (server handoff), `/password-protection`, 404, `/500`                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Draft preview                                   | `/institucional/quem-somos?__draft=<stub pointer>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Flows                                           | minicart add (size pick) and remove, checkout handoff from the minicart, empty cart drawer, header typeahead and submit, PLP sort (desktop dropdown, mobile sheet), PLP filter (desktop sidebar, mobile drawer), PLP "ver mais produtos", PDP shipping simulation (CEP), PDP wishlist as anonymous, mobile menu, desktop mega menu, login link, draft session (pointer cookie carried to the next page, `?__draft=off`)                                                                                                                                    |
| Texts                                           | `robots.txt`, `llms.txt`, `/sitemap.xml`, `.well-known/assetlinks.json` and `apple-app-site-association`, `/api/health/{live,ready}`, legacy VTEX sort 308s (`discovery.config.js` `redirects`), trailing-slash 308, redirects from saved blocks and `.deco/redirects.csv` (permanent, temporary, PDP, external), `/wishlist`, `?__draft=off`, malformed pointer                                                                                                                                                                                           |

### Not captured, and why

- **Algolia** (search page engine and the header autocomplete): the repo's
  `vtex.env` is empty, so locally the store runs the VTEX Intelligent Search
  path, and the harness pins the `NEXT_PUBLIC_ALGOLIA_*` vars empty. The keys
  are search-only and public in a production bundle, but using them needs the
  product owner's approval; once given, set them in `siteEnv` (they would be
  committed there) and re-record.
- **Calls that need the VTEX app key/token** (coupon validation, wishlist
  resolver, product-view analysis): the harness has no credentials, so these
  fail the same way on both sides.
- **The v7 admin protocol** (`/live/_meta`, `/.decofile`, `/deco/*`): gone in
  v8 by design; not a shopper-facing feature.
- **Logged-in surfaces and the VTEX-hosted login/checkout/account pages**:
  third-party pages; only the handoff target is the contract.
- **Analytics/tag beacons** (`thirdParty.block`): fire on timers and
  engagement gates.
- **The remaining ~230 CMS listing landings**: same SearchResult templates as
  the captured ones.

## How determinism is achieved

Same controls as the faststore-fila harness (see its README for the full
table): server-side `fetch` **and `http(s).request`** rewritten to the
record/replay proxy (`parity/runtime/node-shim.cjs`; Next's external rewrites
use http-proxy, not fetch), axios switched to its fetch adapter, frozen server
and browser clocks, seeded `Math.random` / Web Crypto, per-case HAR replay of
browser third-party requests, browser cache disabled, srcsets pinned to the
cache-free winner, eager images, frozen GIF/WebP and video first frames,
animations off, long intervals never fire, skeleton wait
(`skeletonSelector`), and two byte-identical consecutive frames per shot.
Store-specific additions:

| Source of noise                                                                                                                                                                                                                                                                                                                                                                                                      | Control                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CMS-injected scripts (CodePlayer: smart app banner, reviews, size guide, stories) start on a 3.5 s timer that restarts whenever the section re-renders                                                                                                                                                                                                                                                               | `fastTimeouts: [3500]` (those timers fire immediately), `minSettleMs: 5000`, then `settleWaitFor`: settle() waits until all four script tags are in the document                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| The Konfidency loader fills the footer's store-reviews badge on some loads and not others (19 px of footer height)                                                                                                                                                                                                                                                                                                   | `injectCss`: the badge box gets a fixed 70 px and is hidden, so the footer lays out the same either way                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| SSR body unavailable once a page hands off client-side                                                                                                                                                                                                                                                                                                                                                               | the document body is kept from the harness's own navigation fetch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Search: the client rewrites `sort` to `release_desc` or `score_desc`, whichever update lands last, and the sort label flips with it (a race in the site)                                                                                                                                                                                                                                                             | `finalUrl: "path"` and the `search-sort-label` mask on the search cases                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `?page=2` and `?sort=` landings: below the first rows, which products show depends on whether the server-rendered list or the client refetch lands last                                                                                                                                                                                                                                                              | viewport-size shots for `plp-page-2` and `plp-sorted`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Store locator (`/encontre-uma-loja`): full-page height varies by 36 px between identical runs                                                                                                                                                                                                                                                                                                                        | viewport-size shot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| PLP sort dropdown open: the grid behind it shows either list depending on which client update landed                                                                                                                                                                                                                                                                                                                 | no shot of the open state; the sorted result is shot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Live catalog moving during the record (a PLP count read twice gives two values) and identical concurrent reads                                                                                                                                                                                                                                                                                                       | `upstream.stable`: Intelligent Search / catalog GETs replay the case's first recording of their key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Anonymous VTEX cookies read back by the site (`vtex_segment` adds `country` to every IS query; checkout cookies own the orderForm)                                                                                                                                                                                                                                                                                   | Cookie values are kept in the (never committed) recordings; only auth cookies are blanked                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Scroll-snap carousels (mobile benefits bar) resting at a timing-dependent offset                                                                                                                                                                                                                                                                                                                                     | every horizontal scroller is rewound to `scrollLeft = 0` before a shot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| A full-page screenshot resizes the window (Chromium reports 1x1, then the viewport); `useDevice` re-renders on `resize`, so the footer re-mounts mid-shot and its sprite icons are blank in some runs (seen on Linux)                                                                                                                                                                                                | while a shot is taken, `resize` events never reach the page (`determinism.js` item 7); unmuted two frames after the shot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Viewport meta rewritten by `src/fonts/WebFonts.tsx` for 3 s of wall time while next/head writes its own                                                                                                                                                                                                                                                                                                              | `domIgnoreMeta: ["viewport"]` drops it from the hydrated-DOM snapshot (SSR keeps it): a race in the site itself                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Iframe pages (`/entrar`, `/minha-conta`, `/meus-pedidos`) embed a same-origin path that is the store's 404 page off VTEX and poll its height every 500 ms                                                                                                                                                                                                                                                            | viewport-size shot with the iframe masked; the iframe `src` is in the snapshot                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Tracking beacons of the widgets (Trinio `mp/api/track`, Sizebay events)                                                                                                                                                                                                                                                                                                                                              | added to `thirdParty.block`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Widget fetches that complete before the shot on some runs only (Konfidency badge images)                                                                                                                                                                                                                                                                                                                             | `thirdParty.ignore`: replayed but left out of the request lists (applied at capture and at compare)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| AppsFlyer smart app banner: when its creative list lands before the shot, a blank banner covers the mobile header                                                                                                                                                                                                                                                                                                    | `banner.appsflyersdk.com` blocked (the SDK tag still loads and is in the snapshot)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| HiPlatform/DirectTalk chat widget loading on some runs only (a 36 px container at the end of the body, a dozen requests)                                                                                                                                                                                                                                                                                             | `cdn-bot.hiplatform.com` and `dtbot.directtalk.com.br` blocked                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Sizebay fashion-hint widgets: the similar/complementary product iframes under the PDP details are inserted at a timing-dependent moment (the same v7 build shot `pdp~post@mobile` at 3221, 3327 and 4318 px); their recommendation calls answer 404/400                                                                                                                                                              | `injectCss` hides `.szb-similar-container` and `.szb-complementary-container`; the Sizebay scripts still load and are in the snapshot, and the Provador Virtual button is untouched; the widgets' own requests (`fashion-hint.internalsizebay.com`, `ai-image-service.internalsizebay.com`, the `_latest` locale files), which complete before the shot on some runs only, are in `thirdParty.ignore`                                                                                                                                                                                                                                                           |
| Sizebay virtual fitting room: its buttons (Descubra seu tamanho, Tabela de medidas, `#szb-container` after `div#pdp-sku-selector`) and size recommendation appear only once its plugin calls answer, and whether those calls were in the live HAR and answer in time is a race (`pdp~post@desktop` 2440 vs 2374 px between two compares of v7 against itself; `pdp-sku@desktop` without them even after a 20 s wait) | `injectCss` hides `#szb-container` and `#szb-vfr-recommendation`; the plugin calls are in `thirdParty.ignore`. The Sizebay scripts and the Provador Virtual overlay are untouched                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Listing total ("N produtos encontrados") taken from whichever of two IS reads resolves last; the two recordings were taken minutes apart on a live catalog and disagree by a few units                                                                                                                                                                                                                               | `masks`: `listing-total-count` (a replay artifact; live, both reads carry the same total)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Icon SVG sprites (`<use href="/sprites-*.svg#…">`) painted blank until the sprite document arrives                                                                                                                                                                                                                                                                                                                   | before the shots, wait (bounded) until a response for every referenced sprite has been seen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Partial runs (`--only`) see different server-side in-memory caches than full runs                                                                                                                                                                                                                                                                                                                                    | only promote from a full compare run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| The 404 page's `load` event never fires once the CodePlayer scripts start before load                                                                                                                                                                                                                                                                                                                                | navigation waits for `domcontentloaded`, then (bounded, 20 s) for `load`; settle() does the rest                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Content Platform calls                                                                                                                                                                                                                                                                                                                                                                                               | `upstream.forbid`: any call to `/api/content-platform/` or `/_v/cms/api/` is answered 599, listed, and fails record/compare                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Date-gated content                                                                                                                                                                                                                                                                                                                                                                                                   | one build per clock                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Draft pages on desktop reload themselves: Next's `_next/data` prefetches carry the draft cookie and render the whole draft, so a route load outlasts Next's timeout and the router reloads the page (a site behaviour, kept as is)                                                                                                                                                                                   | `capture()` notices a document the page loaded by itself during a capture, waits for it to load and captures again (the case loop retries a page that keeps reloading once); what is shot and compared is the page the reload settles on, and each reload is listed under `selfReloads` in `summary.json`. A harness document fetch that the server resets (`ECONNRESET` on a pooled socket) is retried once. On a slower machine (seen on Linux, mobile too) the reload can land before the first capture: the SSR body is parsed again once the new document is there, and a flow's `goto` settles the document it lands on (also listed under `selfReloads`) |

The frozen clocks are in October 2026. Cookies set from recorded VTEX
responses carry real expiry dates from the recording day, so re-record if a
compare runs long after the record (cart flows are the first to notice).

## Comparing the v8 port

1. Check the port out in this tree (same `parity/` directory and the
   baseline copied over) and run `node parity/run.mjs compare --rebuild`:
   it builds the port per clock the same way (the build steps are the
   store's own `build` script steps) against the recorded upstream.
2. Or build and serve the port elsewhere with the shim preloaded and the
   replay proxy as its upstream (`PARITY_UPSTREAM=http://127.0.0.1:4680
PARITY_NOW=<clock> PARITY_SEED=1337 NODE_OPTIONS="--require <repo>/parity/runtime/node-shim.cjs"`)
   and run `compare --target <url> --clock <clock>`.

Expected differences are signed off by the product owner and encoded in
`pages.json` (`ignoreHeaders`, `approvedDifferences`,
`approvedPixelDifferences`, `masks`), never by editing the baseline; see the
faststore-fila README for the rule formats.
