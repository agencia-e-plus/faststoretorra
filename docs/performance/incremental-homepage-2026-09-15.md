# Torra incremental homepage performance trial

## Identity and scope

- Base: `ddf90679a44d5a16eef35e75ffd25a9e28ea32cd`, branch `sandbox/incremental-performance`.
- Control: `https://torrafaststore.vtex.app/` and main preview `https://sfj-a17184c--torrafaststore.preview.vtex.app/`, build `L8FT-bt77Yabs8aebXTUy`; deployment and Google PSI records are maintained with the PR.
- Target: valid Google PageSpeed Insights **mobile homepage Performance > 90**, preserving current content, behavior, framework, router, CMS and styling system.
- One PR only. No merges, production pushes/deployments, CI/deployment rule changes or production CMS edits.
- Foundation: FastStore CLI/Core 4.4.0, Next.js 16.2.11 Pages Router, React 18.2.0, Tailwind 4.3.0 and existing DaisyUI configuration. These are the installed locked versions, not a proposed migration.
- The public `www.lojastorra.com.br` host currently serves a different app. Its results are not a control for this branch.
- Local raw artifacts: `/Users/gimenes/code/faststoretorra-performance-evidence/`. Local byte comparisons are same-settings gzip estimates, not measured encoded network transfer.

## Ranked hypotheses

1. **Optional custom sections in the eager registry increase homepage JavaScript.** `src/components/index.tsx` statically imports all sections, including PLP/PDP, institutional pages and product-analysis dashboards. The deployed initial shared chunk contains their implementation. Keep home/global entries eager and make the other registry entries explicit `next/dynamic` imports with SSR enabled. Predict fewer initial compressed JavaScript bytes and absent optional modules on the home; disprove the delivery claim if SSR/preloads or another eager importer still include those modules. CPU and PSI benefit remain unproven until measured.
2. **Native FastStore section styles block a home composed of custom sections.** The control has four active Next stylesheet links totaling 663,387 raw bytes / 81,186 estimated gzip bytes. Native Alert/Navbar/RegionBar, ProductShelf and Hero/Incentives styles survive in the emitted graph. Removal needs an official extension that preserves all supported CMS options. The installed core does not forward `experimental.optimizeCss`; the historical Elux forwarding patch is not applicable authorization here.
3. **Hero discovery is late despite a preload.** The current hero is already in SSR, eager/high priority, with correctly partitioned mobile/desktop preloads. The preload is currently at byte 223,009 of the body, after a large header, rather than in the document head. The applied-throttling trace measures 522 ms of resource load delay. Moving the existing responsive hints through `next/head` is a source-level candidate to test next. The image URL ends in `.jpg` but the actual response is already AVIF, 33,722 resource bytes; replacing its format based on the filename would be a false diagnosis.
4. **Font delivery has limited remaining byte opportunity; the existing icon sprite needs its own measurement.** Fonts already use Google Lato 400/700/900 with nonblocking stylesheet loading and three Latin WOFF2 files totaling 41,872 resource bytes. Later network inspection found the external SVG sprite transfers 147,285 encoded bytes on the home. An existing sprite does not prove efficient delivery: unused catalog artwork is a separate candidate to split while preserving all IDs.

## Validation contract

- Build untouched control before source changes; compare emitted HTML, initial script/CSS lists and loadable manifests with the candidate.
- Preserve registry names, props, exports, SSR and all CMS source content.
- Check production home at mobile/desktop, no-JavaScript SSR, first banner, menu, cart, search, client navigation, PLP, PDP and affected special routes. Record unavailable catalog/backend behavior explicitly.
- Run the existing Bun tests and production build. Keep matching baseline failures separate from regressions.
- Public preview commit identity, Google PSI samples and DevTools traces are captured independently by the parent task. Local tests are not a replacement for the requested Google result.

## Setup and baseline observations

- `bun install --frozen-lockfile` succeeded. Bun 1.4.0 rewrote six Yarn peer-selector lines; the install-only diff was restored before experimentation.
- `bun run build` requires Yarn on PATH indirectly through FastStore's `na` invocation, despite the README recommending Bun as the complete runtime. Build is run with temporary npm-exec Node 24.14.0 / Yarn 1.22.22; no repository dependency change is needed.
- Existing `bun test src scripts/deco`: **49 passed, 3 failed**. All failures are in the Deco adapter suite; exact baseline output is saved as `test-control.log`.
- The current first campaign is active through 2026-09-16. Date-sensitive content must be held equivalent in comparisons; this trial does not change its schedule.

## Experiment 1: optional custom registry imports

Status: local delivery benefit verified; first public preview sample improved, with repeated final-candidate measurement still pending.

The change uses explicit top-level `next/dynamic` imports for 40 custom registry entries absent from the current home/global sections. Twelve current home/global entries remain eager. Default SSR stays enabled for every entry; registration keys and CMS props/content are unchanged.

| Local production artifact                              |     Control | Registry candidate |
| ------------------------------------------------------ | ----------: | -----------------: |
| Initial modern JavaScript, raw                         | 1,272,692 B |        1,017,789 B |
| Initial modern JavaScript, same-settings gzip estimate |   345,425 B |          290,857 B |
| Initial modern script files                            |           9 |                  9 |
| HTML raw                                               |   382,411 B |          382,411 B |
| HTML gzip estimate                                     |    46,385 B |           46,380 B |
| Active blocking Next stylesheets                       |           4 |                  4 |
| Blocking CSS gzip estimate                             |    81,186 B |           80,711 B |

This removes **254,903 raw / 54,568 estimated gzip JavaScript bytes (15.8% gzip)** from the initial home graph. The source hypothesis is confirmed at the delivery level. It does not establish a matching TBT/LCP or Google score improvement. The CSS remains blocking; splitting optional custom sections does not solve the native CSS graph.

Validation:

- Untouched control build passed; candidate production build passed with type checking (69.0 s). Existing FastStore/Next configuration and diagnostic dependency warnings occur in both builds.
- Existing Bun suite is unchanged: **49 passed, the same 3 CMS assertions failed**, 52 tests total. Expectations refer to 249 pages/240 landing pages and a removed home `BannerShelf`; current content has 277/268 and no such section.
- Isolated local production Chromium at 412×823 and 1440×900, DPR 1: home hero dimensions/source, menu, below-fold product loading and no-JavaScript rendering preserved; no page errors in either version.
- Exact screenshot comparisons: desktop home (1440×900), mobile menu and mobile no-JavaScript home (412×823) each have **0 differing pixels**. Initial mobile captures differed by 7,593 pixels because alert/benefits carousels were on different frames; repeated captures aligned to the first slide have **0 differing pixels**, without thresholds or masks. This is viewport evidence, not a full-page or loading-CLS claim.
- `/infantil`, `/s?q=Pitikinho`, `/institucional/quem-somos`, `/clique-e-retire`, `/password-protection` and an available product PDP return 200 in both versions with matching product/heading content and no page errors. `/cupons` returns the same 404 in both controls and is recorded as an unavailable route, not a pass. Whole body text is identical for PLP/institutional/FAQ/PDP/password; at the fixed 4.5 s capture, search differs in asynchronous “Ver mais cores” labels and Konfidency rating text. A 12 s settling check gives the same 24 products and 19 color labels in both versions. Search/widget pixels were not claimed identical.
- The empty cart opens with identical content and search submit reaches the same query route. Additional preview interaction checks remain part of handoff.

Public baseline: [Google PSI mobile run](https://pagespeed.web.dev/analysis/https-torrafaststore-vtex-app/l5uqbvjl13?form_factor=mobile), Lighthouse 13.4.1, Moto G Power / Slow 4G, **43** Performance, FCP 2.9 s, LCP 9.2 s, TBT 890 ms, CLS 0.022, Speed Index 7.1 s. This valid report has no runtime error or run warning.

A [second control sample](https://pagespeed.web.dev/analysis/https-torrafaststore-vtex-app/pb2ecb3oe8?form_factor=mobile) on the same build/content scored **37**, with FCP 2.9 s, LCP 7.5 s, TBT 1,724 ms, CLS 0.021 and Speed Index 7.1 s. The [registry-only preview sample](https://pagespeed.web.dev/analysis/https-sfj-55b4d5d--torrafaststore-preview-vtex-app/phhz03g363?form_factor=mobile), commit `59d56b8f796322b2a8d4ed729db384b298fd3cb2`, build `feQcq6ympFqk0Z2etQfhY`, scored **60**, with FCP 2.9 s, LCP 4.5 s, TBT 739 ms, CLS 0.016 and Speed Index 3.9 s. All three reports use the same Google settings and have no run warnings. The control scores span 37–43; one candidate sample is preliminary and does not isolate a stable timing effect. Every valid sample is retained.

A [third control sample](https://pagespeed.web.dev/analysis/https-torrafaststore-vtex-app/oxusfd7tr8?form_factor=mobile) scored **51**, FCP 2.9 s, LCP 7.8 s, TBT 517 ms, CLS 0.022 and Speed Index 7.3 s. The same deployed build and page/global CMS content were verified immediately before measurement. The three valid control scores therefore have **median 43, range 37–51**; one favorable registry sample is insufficient to establish a stable improvement.

A later [fourth control sample](https://pagespeed.web.dev/analysis/https-torrafaststore-vtex-app/f5w5tz69id?form_factor=mobile), with the same build and CMS content reverified, scored **47**: FCP 2.916 s, LCP 9.003 s, TBT 633.5 ms and CLS 0.02174. It has one main document request, zero console errors and no report-level warnings. All four control scores have **median 45, range 37–51**; the earlier three-sample comparisons above remain historical. The reports also record CPU benchmark indices ranging approximately 497–1,036 despite matching test settings, another reason to retain repeated samples and avoid equating score changes with a single source edit.

Independent applied-throttling DevTools control: LCP 3,850 ms = TTFB 263 + resource load delay 522 + resource duration 2,243 + render delay 822 ms. The four blocking stylesheets include a largest sheet completing at 3,427 ms. These observed timings are separate from PSI's simulated 9.2 s LCP. Google reports 1,738 ms first-party CPU and substantial GTM/pixel CPU; tracking is preserved in this experiment.

To disable: revert only the registry import changes. No CMS or runtime configuration rollback is needed.

## Experiment 2: supported Next HTML postprocessor, opt-in Core forwarding

Hypothesis: the four CSS downloads delay first paint despite SSR hero markup. Activate the installed Next Pages Router `optimizeCss` postprocessor through a minimal Core 4.4.0 configuration-forwarding hunk. Predict inlined document-matching rules, no active render-blocking local stylesheet links/preloads, and complete deferred stylesheets/no-JavaScript fallbacks. The timing hypothesis is weakened if the same main-thread/image cost still determines paint; missing dynamic-state CSS or changed layout is a reason to revise/discard.

The patch is version-bound and inert without explicit `experimental.optimizeCss`; the Torra discovery configuration opts in. The exact `critters` alias to `beasties@0.5.4` is compatible with the installed Node/CommonJS postprocessor. This is a paired configuration/dependency experiment, not a stylesheet purge. The unrelated existing password patch stays unchanged. Maintenance and removal conditions are in [patches/README.md](../../patches/README.md).

Status: optimized production build, local delivery/behavior checks and actual preview delivery passed. The registry-only production output is retained separately for attributable comparisons. Public samples for the combined CSS and hero changes appear below.

Remote delivery check: commit `02614a06` built successfully, but preview build `NLGljtKB0SbmCPIvfgERA` still served four blocking stylesheets and only 1,862 B of inline CSS. The emitted CSS contains Tailwind's lowering change; the Next build experiments omit `optimizeCss`. This preview therefore measures registry splitting plus lowered CSS, not critical CSS. Its valid [Google PSI sample](https://pagespeed.web.dev/analysis/https-sfj-ee09ffc--torrafaststore-preview-vtex-app/jc7l4bgz97?form_factor=mobile) scored **40**, FCP 2.9 s, LCP 7.7 s, TBT 1,238.5 ms and CLS 0.022. The sample is retained.

The follow-up applies `patch-package --error-on-fail` explicitly before FastStore generation in the existing project build command. Installed CLI inspection confirms it copies Core's Next configuration; `postinstall` alone did not deliver the patch remotely. The precise dependency-layer copy/cache sequence remains unconfirmed. Two supported numbered patches make independent application possible. The password patch's added code is unchanged; two extra context lines prevent its generic `return false` context from matching its own already-inserted branch. This is required for safe repeat application, not a change to password behavior or CI/deployment rules.

Compatibility findings:

- The first CSS build succeeded but omitted **604 nested selectors** from critical CSS. It is not the retained candidate. Tailwind 4's official `--optimize` pass lowers nesting through its already-installed Lightning CSS pipeline. Plain regeneration before the flag was byte-identical to the checked-in CSS. Both one-shot and watch generation now use the optimizer, so local development cannot silently restore unsupported nesting. The final build and inspected dynamic route output have **zero unparseable-selector warnings**.
- Bun 1.4.0 exported the aliased package under the wrong Yarn key. A clean Yarn 1.22.22 frozen install demonstrated the failure. The small Node `postinstall` normalizer derives direct aliases from the manifest and corrects their Yarn keys; the normalized clean frozen Yarn install and explicit postinstall passed. Installed Core remains 4.4.0, Next remains 16.2.11, and the CommonJS `critters` constructor resolves correctly.
- An incremental local dependency install reapplied the existing password hunk, producing a duplicate declaration. That failed build was retained as a setup failure, not called a pass; the original password hunk was restored byte-for-byte. Clean isolated installations verify exactly one original declaration and one CSS forwarding hunk.
- The first CSS commit (`42c9c6d`) failed its WebOps check with empty build logs before any preview was available. A reduced dependency-layer probe containing only `package.json`, `yarn.lock` and `patches/` reproduced a `MODULE_NOT_FOUND` failure in the new normalizer hook. The follow-up guards the normalizer file's presence while preserving failures inside it and all `patch-package` failures; the committed Yarn lockfile is already normalized. The actual remote packaging sequence could not be confirmed from the empty check output or authenticated dashboard, so this is a reproduced compatibility fix, not a proven diagnosis of that remote failure.

| Local production HTML                  | Registry control | Optimized critical CSS |
| -------------------------------------- | ---------------: | ---------------------: |
| Raw bytes                              |          382,411 |                436,514 |
| Same-settings gzip estimate            |           46,380 |                 57,517 |
| Inline CSS bytes                       |            1,862 |                 57,112 |
| Active blocking local stylesheet links |                4 |                      0 |
| Local stylesheet preloads              |                4 |                      0 |
| Deferred full local stylesheets        |                0 |                      4 |

Validation:

- Final production build passed with type checking in 67.0 s. Existing Bun tests remain 49 passing / the same 3 content-expectation failures.
- After the hook compatibility fix, an isolated Node 24.14.0 / Yarn 1.22.22 frozen install with only manifest, lockfile and patches passed in 15.1 s (`--ignore-scripts` for dependency binaries); explicit project `postinstall` passed in 0.48 s with one password declaration and one CSS-forwarding hunk. Adding the normalizer source and reproducing Bun's wrong alias key confirmed that the guarded hook still restores the committed lockfile exactly.
- The numbered patch sequence passed twice each against exact Core 4.4.0 fixtures in pristine, password-only and previously combined states. Each ends with one password declaration and one CSS-forwarding entry. Full builds starting with both prior hunks and with pristine Core also passed (67.9 / 66.8 s); both apply the patches before generation. The generated Next configuration enables `optimizeCss` again. The subsequent remote delivery check below confirms that the correction reached the preview.
- All representative route statuses, primary content, product availability, search submission, cart opening and page-error checks match the registry control. The same `/cupons` 404 and asynchronous widget/color-label limits remain.
- After aligning first carousel frames, normal mobile (412×823) and desktop (1440×900) homepage screenshots have **0 differing pixels**. Mobile menu and no-JavaScript viewport screenshots also have **0 differing pixels**. No thresholds/masks were used.
- A separate SSR first-paint diagnostic blocked initial Next scripts in both samples and additionally blocked external local CSS in one sample. Both retain identical header/hero geometry and all 17 hidden drawers stay hidden. The remaining differences are 599 mobile pixels (search placeholder) and 421,178 desktop pixels (mostly low-amplitude image rasterization: mean channel difference 0.72/255, plus header text). This diagnostic is not a functioning-storefront performance run or a claim of exact critical-only pixels. Full-page body height differs 44 px mobile / 8 px desktop in the deliberately incomplete-style sample, so this does not establish zero loading CLS.

The added HTML is paid on each document response; reusable complete stylesheets remain available and cacheable. Disabling `experimental.optimizeCss` and rebuilding returns the prior delivery mode; the optimizer can remain as a semantics-preserving CSS generation option.

## Experiment 3: early responsive hero discovery

Hypothesis: the existing first-slide image preload is discovered late because it is rendered in the body after the large header. Move the same links through Pages Router `next/head`, preserving their URLs, mutually exclusive mobile/desktop media queries, priority, image markup and campaign matching. Predict earlier image requests without fetching both responsive assets; unchanged request timing or a different selected image would weaken or disprove the hypothesis.

The source change is confined to `BannerSliderLcpHints.tsx`. In the CSS-only production HTML the mobile/desktop preloads appear at offsets 271,667 / 271,852. The candidate emits them in the head at offsets 2,748 / 2,948. HTML changes by +45 raw / +105 same-settings gzip bytes. The full image URLs and priority/media conditions remain identical.

Validation:

- Production build and type checking passed in 68.6 s; source formatting passed.
- Isolated Chromium with 150 ms request latency, 204,800 B/s download, 96,000 B/s upload and 4× CPU slowdown requested exactly the selected first-slide image per viewport. Mobile remains 570×650 rendered at 412×469.8125; desktop remains 1920×550 rendered at 1440×412.5. No page errors occurred.
- The initial paired diagnostic observed mobile image request start 360.1 → 174.4 ms and desktop 337.6 → 176.1 ms. Local observed LCP was 2,540 → 2,448 ms mobile and 3,128 → 2,964 ms desktop. A retained second CSS-only control observed starts of 352.7 / 338.6 ms and LCP of 2,656 / 3,140 ms, with one initial hero request on each device. These local samples validate discovery behavior; they are neither Google PSI scores nor evidence of a stable timing improvement by themselves.
- Aligned mobile (412×823), desktop (1440×900) and no-JavaScript mobile viewport captures each have **0 differing pixels**, with no masks or thresholds.
- Client navigation to `/institucional/quem-somos` removes the image hints; returning home restores exactly the two responsive head hints. No body preload duplicates remain.

Reverting this single component change disables the discovery experiment independently of CSS inlining.

### Public delivery and measurements for CSS plus hero

Commit `68a8a2555c9aa5064a2411ed26925448291f07f2` passed WebOps and serves build `3uC0d8yNwFjId3LZ7RfxO` at [its preview](https://sfj-7e42bff--torrafaststore.preview.vtex.app/). The build log confirms both Core patches apply before generation and `optimizeCss` is enabled. The actual document has **52,853 inline CSS bytes, zero active blocking Next stylesheets/preloads, four deferred full stylesheets with no-JavaScript fallbacks, and the two responsive image hints in the head**. Page/global CMS props match the control. This verifies delivery; the earlier green build did not.

| Valid Google PSI mobile run                                                                                                         | Performance |   FCP |   LCP |        TBT |     CLS | Speed Index |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------: | ----: | ----: | ---------: | ------: | ----------: |
| [CSS + hero 1](https://pagespeed.web.dev/analysis/https-sfj-7e42bff--torrafaststore-preview-vtex-app/woctf4v4i6?form_factor=mobile) |          65 | 2.9 s | 3.2 s |     987 ms | 0.00045 |       4.0 s |
| [CSS + hero 2](https://pagespeed.web.dev/analysis/https-sfj-7e42bff--torrafaststore-preview-vtex-app/i6cwa5w1rg?form_factor=mobile) |          59 | 2.7 s | 3.8 s | 1,309.5 ms | 0.01476 |       3.9 s |
| [CSS + hero 3](https://pagespeed.web.dev/analysis/https-sfj-7e42bff--torrafaststore-preview-vtex-app/6uttzz1r8a?form_factor=mobile) |          71 | 2.9 s | 2.9 s |   673.5 ms | 0.01632 |       4.3 s |

All three use the same Lighthouse 13.4.1 / Moto G Power / simulated Slow 4G settings as the controls and have no report-level `runtimeError` or `runWarnings`. Those fields do not mean the measured browser had no errors: the 65-point report contains three console errors, including two network timeouts; the 71-point report contains five console errors, including four timeouts. Their **reported median is 65, range 59–71**, versus control median 43, range 37–51. The first report has no render-blocking request findings. These combined-change samples have lower reported LCP, but first paint remains around 2.7–2.9 s and main-thread blocking is substantial. Network failures limit attribution. The target above 90 has not been reached. No single optimization is credited with the entire score difference.

A separate actual Chrome trace at 412×823, DPR 1.75, 4× CPU and Slow 4G observed FCP 1,104 ms and LCP **4,399 ms = TTFB 560 + discovery 300 + download 3,510 + render delay 29 ms**. Its hero request uses the same 33,722 B AVIF. Render wait is small in that run, but network duration is larger, so this trace does not demonstrate an LCP improvement over the earlier 3,850 ms actual control trace. It also shows the existing sprite downloading 147,285 encoded bytes from 930 to 5,767 ms, competing with initial scripts and the hero. This motivated the next sprite experiment. The applied-throttling trace, Lighthouse's observed insight breakdown and its simulated headline metrics remain separate measurements.

## Experiment 4: closed drawer portal timing — discarded

Instrumented startup found 32 drawer removal occurrences: the 17 closed drawers, including their nested subtrees, are moved to `document.body` after hydration. The local experiment kept closed SSR markup in place until first use and retained each portal afterward. It reduced startup removal occurrences to zero on mobile and desktop.

That result did not meet the behavior contract. The first implementation inserted an already-open portal and skipped the first CSS opening transition (zero translated frames versus 19 in the control). A revision established the new portal's closed style before opening through React state, preserving the existing animation. It then made mobile interaction slower: a retained paired 4× CPU diagnostic measured first-menu click duration **208 → 472 ms**, first-submenu **40 → 96 ms**, and keyboard menu reopening **176 → 320 ms**. Desktop cart opening was faster in that sample, but it did not offset the mobile regression. These are local Event Timing observations, not field INP estimates.

Menu/submenu content, accordion state across reopening, keyboard menu behavior and cart button actions matched in the probes. Cart Escape remained nonfunctional in both control and candidate; it is a pre-existing issue, not a passed close check. No drawer source change is retained. Startup scores must not be improved by transferring excessive work into the first real navigation interaction.

## Experiment 5: carousel layout reads before state writes

The startup profile maps a forced-layout caller to `SliderJS.goToItem`. Its type guard read `offsetLeft` immediately after writing the step label; the final target calculation read geometry after changing slide/dot/arrow attributes. The change checks `instanceof HTMLElement` and calculates the same target before those writes. Current active-state styles were inspected: PDP thumbnail borders belong to separate dots, and arrow visibility does not change the slider's position. Scrolling options, indices, paging and event listeners stay the same.

Production build/type checking passed in 68.7 s. A paired local geometry diagnostic covered homepage, `/infantil` and an available PDP at 412 px and 1440 px. All 26 controllers present in both fixed-time samples matched across 84 actions, including next/previous, second/last dots, visible items and disabled arrows. A follow-up waited explicitly for the asynchronous product shelf and confirmed matching controls on both devices. Slider-item `offsetLeft` reads fell from 101 to zero in the route sample and from 15/13 to zero in the shelf checks. No page errors occurred.

The diagnostic records native scroll options but executes them instantly in both versions to compare target geometry; it is not an animation or performance benchmark. The candidate shelf had not loaded at the first fixed timeout, so that initial absence is retained and the explicit readiness follow-up is reported separately. Fewer synchronous geometry reads are confirmed; a Google TBT improvement is not yet established.

## Experiment 6: split the already-lazy product shelf

`ProductShelf`, `BannerNewsCarrousel` and `Newsletter` are already represented by FastStore viewport placeholders in the actual homepage SSR. Their modules nevertheless remained in the eager custom registry. The first attempt split all three with explicit `next/dynamic` imports, preserving named components, registry keys, default SSR support and existing viewport/TTI conditions.

That three-entry production build/type check passed in 70.5 s and removed 47,916 raw / 12,654 gzip bytes from initial JavaScript. Its complete asynchronous chunks total 16,599 gzip bytes when eventually requested. SSR, settled content and form validation matched, but a cold-browser fast-scroll check with 150 ms latency, 204,800 B/s download and 4× CPU exposed a regression. Core removed the newsletter's 823 px placeholder before its module arrived, leaving a 202 ms empty interval. The control replaced the placeholder and content in the same update. The added collapse/expansion produced observed layout-shift entries of 1.0 and 0.704, versus the control's single 0.295 transition. These are local scripted-scroll diagnostics, not homepage PSI CLS scores. The default-null three-entry attempt is discarded.

The smaller revision keeps `BannerNewsCarrousel` and `Newsletter` eager. Only `ProductShelf` is split, with its existing `<Loader />` as the module-loading fallback. The shelf already renders that exact loader while its product query resolves; this avoids copying Core's private placeholder height or adding visibility/CSS coupling.

The revised production build/type check passed in 71.1 s. Compared with the Slider-only build, initial modern JavaScript changes from **1,017,821 to 981,288 raw bytes** and **290,887 to 280,265 gzip bytes**, a reduction of 36,533 raw / 10,622 gzip bytes (3.65%). Gzip uses the same level-9 Python method as earlier estimates. Its three async chunks total 12,313 gzip bytes when requested; the extra chunk overhead is retained in the accounting.

HTML remains 436,559 raw bytes with 57,112 inline CSS bytes. Page/global CMS props are identical, and the entire HTML matches after normalizing only Next asset URLs, build ID and `generated-at` metadata. All six SSR placeholders remain identical.

The same cold fast-scroll diagnostic now replaces the shelf placeholder with its Loader in the same mutation-observer update in both builds: zero empty interval, identical final product links and no page errors. This preserves the loading state; it does not claim faster product-query completion. Local mobile/desktop checks render the same nine product links, five news links/images and newsletter text, default checkbox state and empty/invalid-email validation messages. No newsletter request is submitted.

Aligned homepage screenshots at 412×823 and 1440×900, waiting for visible image decoding in both versions, have **zero differing pixels**. The mobile no-JavaScript capture also has zero differing pixels and identical text, links and placeholders. These are viewport comparisons: mobile body height differs by 33 px at the fixed post-form capture while asynchronous product/widget states are still active; full-page geometry is not claimed identical. Category and PDP smoke checks return 200, matching titles/headings and product links, with no page errors. The public timing effect remains to be measured.

## Experiment 7: split the existing icon catalog

The existing `sprites.svg` transfers 147,285 encoded bytes on the home. Source inspection found 175 accepted icon names and 174 nonempty symbols, including legacy, payment and dashboard artwork. `DiscountRounded.svg` is already empty; this experiment does not create a replacement glyph or change its public name.

The generator now emits `sprites-ui.svg` for names found as literals in component code and local CMS blocks, and `sprites-extra.svg` for the remaining catalog. This is conservative grouping, not icon deletion. `Icon` keeps its typed ID and SVG props and selects the correct file from generated metadata, including dynamic/CMS names. Symbols sharing SVG IDs or local references stay together. The full `sprites.svg` stays byte-for-byte unchanged for cached pages and direct references.

| Generated asset                                  |       Raw | Same-settings gzip estimate | Nonempty symbols |
| ------------------------------------------------ | --------: | --------------------------: | ---------------: |
| Existing full sprite, retained for compatibility | 464,753 B |                   149,496 B |              174 |
| Primary sprite                                   | 247,911 B |                    80,490 B |              112 |
| Extra sprite                                     | 170,002 B |                    67,152 B |               62 |

When only the primary file is needed, the estimated compressed saving is **69,006 B (46.2%)**. A route needing both new files pays 147,642 estimated compressed bytes in total. The actual local homepage network uses only the primary sprite: **147,285 → 79,723 encoded bytes**, a measured saving of 67,562 B. Those wire sizes are distinct from the same-settings gzip estimates.

Two generation details were necessary for correctness. The previous case-normalization of `viewbox` could duplicate an existing `viewBox` attribute; preserving source attributes instead regenerates the original complete sprite exactly. A meaningful isolated CLI test covers catalog availability, code/CMS grouping, shared SVG definitions, quoted/spaced reference syntax, attribute preservation and repeatable generation. Its quoted-reference case failed before the matcher correction and passes afterward.

The first build passed but skipped assets under `public/sprites/`, because FastStore CLI 4.4.0 filters directory names by allowed file suffixes. The retained files sit directly under `public/`; the revised production build/type check passed in 69.4 s. All three files survive in both source and generated output and return 200 with exact bytes. There is no additional CLI patch.

All 174 actual symbols were rendered at 16, 32 and 64 px in paired Chromium atlases: **zero differing pixels** at every size. Rendering the real `Icon` component for all 175 accepted names gives zero routing mismatches; the existing empty asset remains empty. Homepage CMS props and SSR are unchanged after normalizing build metadata and only the sprite pathname, preserving fragment IDs. Full HTML adds 642 raw / 11 estimated gzip bytes because of the longer asset path. Initial JavaScript adds 961 raw / 124 estimated gzip bytes for sprite selection (982,249 raw / 280,389 estimated gzip total).

The 43 homepage icon IDs and 214 `<use>` elements all resolve. Across 24 mobile/desktop menu, submenu and cart actions, observable behavior matches with no page errors. PLP/PDP return 200 with matching titles, headings and product links. Independent desktop and no-JavaScript homepage screenshots have zero differing pixels. Mobile screenshots retain **17,433 differing pixels**, all in the bottom mosaic strip at y=772–823, even after matching decoded image sources and geometry; 17,381 of those differ by at most two channel levels, and the mean channel difference over the viewport is 0.028/255. These remain nonzero results, not a thresholded pass.

A separate attribution check switches only the old/new sprite references within the same settled page. Mobile homepage, menu and cart, plus desktop cart, have **zero differing pixels**. This confirms equivalent current glyph output. Independent drawer captures with active animations and a desktop mosaic raster difference are retained as comparison limits; full-page pixel identity is not claimed. Stable local candidate: build `8MyXcvMT8JuSgBjQsB198`, snapshot `split-sprite-app`.

The deployed candidate at `https://sfj-3b058c7--torrafaststore.preview.vtex.app/` (commit `cd94f03`, build `ltN5uw6OqDYY-9FdYXcnR`) confirms the generated delivery: 214 homepage SVG uses reference 43 IDs in `sprites-ui.svg`; all three sprite files return 200 with exact hashes. Actual encoded delivery is 79,723 B for the primary file, 67,357 B for the extra file and 147,285 B for the compatibility file. CMS props remain equal to the control, and the deployed page retains 52,853 B of inline CSS, zero blocking stylesheets, four deferred stylesheets and the responsive hero head hints. Google PSI results are recorded separately from these byte and identity checks.

| Google PSI mobile run                                                                                                                            | Performance |   FCP |    LCP |        TBT | Navigation/error qualification                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------: | ----: | -----: | ---------: | ------------------------------------------------------------------------------- |
| [Sprite + shelf + slider 1](https://pagespeed.web.dev/analysis/https-sfj-3b058c7--torrafaststore-preview-vtex-app/i92kqn0efn?form_factor=mobile) |          50 | 3.0 s | 16.0 s |   823.5 ms | Three same-homepage document requests; 15 console errors, including 13 timeouts |
| [Sprite + shelf + slider 2](https://pagespeed.web.dev/analysis/https-sfj-3b058c7--torrafaststore-preview-vtex-app/6o34brwblv?form_factor=mobile) |          55 | 2.7 s |  4.3 s | 1,360.5 ms | One homepage document request; no console errors                                |
| [Sprite + shelf + slider 3](https://pagespeed.web.dev/analysis/https-sfj-3b058c7--torrafaststore-preview-vtex-app/5s08suwp98?form_factor=mobile) |          53 | 2.7 s |  4.3 s |   1,670 ms | One homepage document request; no console errors                                |

All three returned scores without report-level runtime errors or warnings; all are retained. Their reported median is **53, range 50–55**, and the first is a degraded navigation sample. Its repeated document requests occur at approximately 0, 5.45 and 11.43 s; the 16 s LCP is not attributed to carousel autoplay. The two single-navigation samples still have substantial TBT. Verified byte savings therefore have not established a stable score gain for these combined changes, and the target remains unmet.

## Experiment 8: avoid the redundant nested drawer mount

The existing drawer mounts its SSR subtree inline and moves it into a portal after mounting. When the root menu moves, each of its 15 nested drawers mounts inline again and then moves in its own effect. A local context can identify this second inline mount without changing the original SSR or the root portal timing.

The first variant initialized nested drawers as already mounted. It reduced removed drawer occurrences from 32 to 17 on mobile and desktop, preserved the first-open and reopen animations, and produced no hydration errors. However, React inserted the child portals before the parent portal. A real keyboard comparison found that Tab from the parent menu's last link wrapped to page content instead of reaching the submenu, and Shift+Tab from the submenu also changed. This variant is **discarded** despite its lower startup mutation count. Its source, keyboard traces and timing captures remain in the external evidence directory.

The retained revision leaves the original `mounted=false` state and effect ordering intact. Only a closed nested drawer already inside a portal omits its redundant inline mount before that existing effect creates its final portal. The initial SSR context is false, and `open=true` or `asPortal=false` follow their original paths. No work is deferred until a user interaction.

The production build/type check passed in 72.9 s. Initial JavaScript adds 122 raw / 39 estimated gzip bytes; homepage HTML remains 437,201 raw bytes with 57,112 inline CSS bytes. SSR is identical after normalizing only build IDs, static asset paths and the generated-at timestamp. The stable local snapshot is `drawer-ordered-app`, build `yCIqnyLTeAzwxkQFypd20`.

All 26 mobile/desktop interaction states match the control, including final drawer order, focus, overlay labels, stacking hit targets, retained accordion state and desktop backdrop closing. Three Tab/Shift+Tab sequences now match exactly. An early-click check at 4× CPU and 150 ms / 200 KBps starts while neither page has mounted a portal; menu, submenu and Escape work in both. An isolated hydration fixture preserves SSR, open drawers, inline drawers and edited child state across closing/reopening, with valid label/input relationships. Its anonymous child `useId` counter changes when the redundant mount is omitted; arbitrary generated strings are not claimed identical. The actual homepage's drawer IDs and relationships match. No console or hydration errors occurred in these checks. The pre-existing empty-cart Escape limitation remains in both versions.

Normal first-open and reopen animations run in both builds, starting offscreen and ending fully open. In one quiet 4× CPU pair, the first open frame was 92.8 → 98.3 ms for the root menu and 18.7 → 20.2 ms for its submenu. These are instrumented frame observations, not INP or a proven latency improvement. Independent fixed-time screenshots retain differences from carousel/animation states. A separate static attribution pass, with transitions disabled equally and carousels aligned, has **zero differing pixels** for mobile home/menu/submenu/cart and desktop home/cart; normal animation behavior was checked separately.

Startup drawer removals fall from **32 to 17** in both viewport probes and the paired applied-throttling trace. Across that trace's full observation window, long tasks fall from eight totaling 664 ms to six totaling 462 ms. This is one local 4× CPU / 150 ms / 200 KBps diagnostic with no competing local browser or build; it is not Google PSI or isolated component CPU. Removal markers do not cover the candidate's later addition-only phase, so their containing task durations are not used as a component CPU saving. The verified reduction is the 15 redundant subtree mounts/moves, with preserved interaction behavior.

## Experiment 9: skip unchanged header props

A Fiber commit diagnostic on the drawer candidate observed three `Header` renders over 15 seconds. The second and third received new props objects whose individual values were unchanged. Applying React's default `memo` comparison to the existing `Header` component reduces this to **one render and zero unchanged-prop renders** in the paired count diagnostic. This is a render-count result, not a CPU or Google score measurement; independent child commits continue.

The production build/type check passed in 70.0 s. Initial JavaScript adds 12 raw / 10 estimated gzip bytes; initial HTML and inline CSS byte counts are unchanged, and normalized SSR is identical. The local candidate is build `JT-l-ecohBkGVE5E1ZU8t`, snapshot `header-memo-app`.

All 23 mobile/desktop interaction states match: the header shrinks on scrolling down, remains compact at 100 px and expands at the top; menu/submenu/cart state still updates; typing, clearing and submitting search work; the logo returns to the homepage. No console or hydration errors occurred. Static visual comparisons give zero differing pixels for mobile home/menu/submenu/cart and desktop home/cart with matching carousel/animation state. No custom comparator, context change, timer or tracking change is introduced.

A local browser-only Next data fixture also replaces one CMS header link label during a non-shallow homepage query navigation. The existing header DOM node remains mounted while the changed label appears, then restores the original label on returning to the unmodified homepage, in both builds without errors. This validates changed props as well as unchanged-prop bailouts. An earlier cross-route fixture remounted the header and is retained only as route-change coverage; it does not prove an in-place update. No source or CMS content is changed by either fixture.

### Public measurements after the drawer and header changes

The preview for `af2d2e6` at `https://sfj-0cc4136--torrafaststore.preview.vtex.app/` returned:

| Google PSI mobile run                                                                                                                    | Performance |   FCP |   LCP |      TBT |     CLS | Navigation/error qualification                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------: | ----: | ----: | -------: | ------: | ------------------------------------------------------------------- |
| [Drawer + header 1](https://pagespeed.web.dev/analysis/https-sfj-0cc4136--torrafaststore-preview-vtex-app/ggn5sodejo?form_factor=mobile) |          70 | 2.9 s | 3.0 s |   754 ms | 0.02401 | One homepage document; five console errors, including four timeouts |
| [Drawer + header 2](https://pagespeed.web.dev/analysis/https-sfj-0cc4136--torrafaststore-preview-vtex-app/e3vppsdm5q?form_factor=mobile) |          71 | 2.9 s | 3.0 s |   755 ms | 0.01501 | One homepage document; no console errors                            |
| [Drawer + header 3](https://pagespeed.web.dev/analysis/https-sfj-0cc4136--torrafaststore-preview-vtex-app/oxkb8zkry1?form_factor=mobile) |          57 | 2.9 s | 4.1 s | 1,192 ms | 0.01596 | One homepage document; no console errors                            |

All three have no report-level runtime errors or warnings and are retained. Their reported median is **70, range 57–71**, compared with the complete four-run control median **45, range 37–51**. All four controls have one homepage document request and no console errors. The first candidate sample includes network failures, and all samples still have substantial TBT. These combined-change results do not isolate either the drawer or memo timing effect, and the target above 90 remains unmet.

## Experiment 10: banner route prefetch — discarded

A fresh no-input homepage requested seven Next page-data resources. A broad local opt-out for banner links reduced that to one: 329,012 → 19,053 encoded bytes in the paired local samples. Internal links retained native Pages Router hover/touch prefetch, SPA navigation, destinations and promotion attributes. The installed Next 16.2.11 implementation checks `prefetch={false}` for viewport prefetch while its mouse/touch handlers still request data.

The first visible hero exposed the tradeoff. In one quiet cold-browser pair at 4× CPU, 150 ms latency and 204,800 B/s, a tap five seconds after DOMContentLoaded reached `/outlet` in **88 → 1,613 ms** from touchstart; two animation frames after the route change took 155 → 1,654 ms. The control already had the destination data. Both used SPA navigation with one initial document and no page errors. The immediate capture was before settled destination content and does not establish complete content or analytics delivery. This increased first-tap wait is sufficient to reject the broad opt-out.

A narrower revision kept automatic prefetch for the first slide in each carousel and for other banner links, disabling it only for later slides. Its production build/type check passed, but the no-input sample still requested six resources, totaling 316,903 encoded bytes. It removed only the second-slide request, approximately 12 KB. The largest `/calcados` route is also linked from the partly visible mosaic at y=772 and another first slide; an offscreen hero link to the same URL did not establish the actual initiator. Native hover/touch requests for the later slide still worked without errors. This small delivery benefit does not justify changing its navigation preparation, so this revision is also discarded. Neither variant is pushed or retained in source.

The oversized route-data payload remains a separate diagnosis: the local `/calcados` JSON includes a 690,105-byte `DescriptionSEOPLP` section containing a route-indexed CMS list. Filtering that data would require preserving initial empty-path matching, specificity, actual request paths and client navigation. No CMS content or delivery filter is changed by this experiment.

## Experiment 11: use the canonical sales-channel representation

The configured session encoded sales channel 1 as a JSON number; `ValidateSession` returns the same channel as a JSON string. The installed API's `Channel` type and localization settings use strings. Public and local request evidence shows two empty-term suggestion queries with otherwise identical variables, because the channel string changes the query key after validation.

The one-line change in `discovery.config.js` uses `"salesChannel":"1"`. The actual policy remains 1, region remains empty, and currency, locale, country, environment and session validation are unchanged. Both project consumers of the sales-channel value already normalize it with `String(...)` for Intelligent Search facets and Checkout simulation.

The production build/type check passed in 69.4 s. In **two fresh browser contexts per version**, initial suggestion requests fall from two to one, each returning 200. The responses are exactly equal, including ten suggested terms and product total count 22,052. The two session-validation calls remain: the second returns null after the existing additional session metadata update. No reduction in that validation work is claimed.

The `/infantil` and available PDP checks return 200 with identical server product data, visible product links, prices, headings and titles. The PDP's initial product query count also falls from two to one with an equal response. The empty cart text/state matches. A separate real visible-input search for `calça` returns identical variables, five suggestion products, four terms and matching rendered results, without page or console errors. The first broad probe addressed a hidden search input and left its value empty; it is retained as a no-op, not counted as the search pass. Cart checkout submission and authenticated sessions are outside these checks.

Homepage HTML remains 437,201 raw bytes with 57,112 inline CSS bytes, and matches exactly after normalizing only generated time, build ID and Next asset URLs. Initial JavaScript changes by +2 raw / −5 same-settings gzip bytes; byte savings are not the rationale. This experiment removes duplicate query work caused by a representation mismatch. A Google PSI timing gain is not yet established.

## Experiment 12: load the optional Algolia SDK on use

The Algolia lite SDK was part of the initial custom bundle before any search was entered. The local production build uses the VTEX fallback; subsequent live browser verification confirms that production uses configured Algolia autocomplete. The two project callers of `getAlgoliaSearchClient` already return promises. The client now loads `algoliasearch/lite` through one cached import promise, and those callers await it. Configuration guards, credentials, client reuse and request semantics stay in place. A failed initialization clears the promise so a later call can retry; ordinary search errors keep the existing client. The installed dependency remains 4.24.0.

The production build/type check passed in 70.3 s. Initial modern JavaScript changes from **982,385 → 968,989 raw bytes** and **280,433 → 276,551 same-settings gzip bytes**, saving 13,396 raw / 3,882 gzip bytes. The separate SDK chunk is 13,682 raw / 4,462 gzip bytes, so a visitor who needs it eventually pays about 580 extra compressed bytes overall plus its first-load roundtrip. This measured net saving is smaller than the original source-module estimate. No material Google score gain is assumed from these bytes.

The local homepage requests neither the SDK chunk nor an Algolia endpoint in a fresh eight-second no-input check, with no browser errors. Its HTML and inline CSS remain 437,201 / 57,112 raw bytes, and the full HTML matches after normalizing only build metadata and Next asset URLs. A visible-input local VTEX fallback search for `calça` has equal variables, response data and rendered results before and after, without page or console errors. These checks do not establish the live Algolia first-query cost; public enabled-provider delivery and cold-search validation are required separately.

An isolated browser fixture bundles the real project client/search source with fake configured credentials and intercepts every Algolia request. Both versions produce exactly equal requests and results for suggestions and a sorted, paginated, filtered listing, including click analytics, user token, hit IDs and facets. Eight concurrent calls resolve to the same client. A synthetic HTTP 400 reaches the caller and subsequent searches retain the same client. A separate injected first-constructor failure produces one rejected construction shared by eight callers, then one successful construction shared by the retry. This tests initialization-error recovery, not a real CDN chunk outage. With configuration absent, client, listing and suggestion calls return null and request no SDK chunk. No live Algolia request, CMS change, consent change or analytics-loader change is part of these fixtures.

## Experiment 13: show CMS suggestions without an empty search request

An empty search field displays the configured CMS suggestions; its product list returns null. The previous component still queried VTEX with an empty term and ignored the returned terms; the local fallback waited behind a Loader. The live Algolia branch already displays CMS terms, but also issues unused empty VTEX queries. The observed empty response contains no products, so its divider is absent. The project component now renders those CMS suggestions directly and mounts the existing VTEX query hook only for nonempty text with that provider selected. The Algolia hook remains mounted at the same level, preserving its user-token effect across typing, clearing and provider changes. The component boundary controls mounting while keeping each hook's order stable, without copying a private query or using an unsupported null cast.

The production build/type check passed in 70.8 s. In one fresh mobile and desktop run per version, initial empty-term requests fall from one to zero. Across focus, typing `calça`, clear, retype and clear again, total suggestion requests fall from four to one; all removed requests have an empty term. The typed response, all twelve captured text/link/input/event states and both Tab/Shift+Tab sequences match exactly, with no page or console errors. With a synthetic cookie, all three existing user-token pushes remain three throughout the interactions; the autocomplete query event remains one in both versions.

A controlled component fixture also covers thirteen CMS-prop, provider, typed/error/clear/recovery states. It uses the real component and Algolia hook, controlled VTEX query/enrichment responses and intercepted Algolia transport. Text, links, insight attributes, token/`Hits Viewed` events and Algolia requests match. The existing Algolia behavior after clearing a failed query remains unchanged; a subsequent valid query recovers. This fixture is compatibility evidence, not a live-provider or visual benchmark.

Local fallback SSR now includes 27 configured suggestion links in place of three hidden Loaders. Page/global CMS props and server data remain equal. Local HTML changes from 437,201 to 438,621 raw bytes; the critical postprocessor no longer includes 4,259 bytes of initially unused Loader styles, reducing inline CSS from 57,112 to 52,853 bytes. The earlier public Algolia preview already has 27 CMS suggestion links and 52,853 inline CSS bytes, so these exact local SSR/CSS savings must not be credited to public delivery. Initial JavaScript adds 335 raw / 82 gzip bytes in the local comparison. Complete CSS remains available. An early-typing check at 4× CPU and 150 ms / 204,800 B/s, holding the typed response for 1.5 s, confirms the same visible 24×24 Loader, position and SVG mask, with complete styles loaded and no page errors. This check validates feedback, not response timing.

Static desktop home, empty-search and typed-result viewport captures have zero differing pixels. Mobile home/empty captures retain 9,115 differing pixels in the bottom mosaic; the typed capture retains 18,167 across the mosaic, top alert and shipping carousel. The search-result panel itself has zero differing pixels. Whole mobile viewport equality is not claimed. In the fallback, CMS suggestions intentionally become available immediately, including in server markup, rather than waiting for an unrelated empty-query response; the enabled Algolia branch preserves its existing CMS-first display. A Google performance gain remains to be measured.

## Experiment 14: avoid equal-value global configuration writes

The global configuration section subscribed to the complete Zustand store while using only its setter. Core also supplied new props objects with identical field values. Each such render reran its effect, wrote an equivalent configuration snapshot and notified consumers. The section now uses React's shallow `memo` comparison and subscribes only to the existing stable setter. Its effect, payment-method normalization, money parsing, defaults and CMS precedence are unchanged.

The production build/type check passed in 70.3 s. In one twelve-second homepage count probe per version, actual cloned Fibers with `PerformedWork` fall from **six renders to one**. The control includes two parent renders with no changed prop values followed by equivalent store snapshots. These instrumented counts establish avoided work, not CPU milliseconds or a Google score gain. The selector no longer exposes the complete snapshot on that Fiber, so candidate write counts are checked separately through the real store subscription.

A browser fixture using the actual component, parsing helpers and Zustand store covers initial values, three equal-prop updates, changed CMS values, another store update, logo removal and restoration. All eight resulting store states match exactly. The three equal-value writes disappear, and the consumer renders fall from nine to six; changed values still notify readers. This includes legacy payment IDs, decimal money strings and clearing/restoring the logo. An actual same-route Next page-data response fixture changes and restores the logo's CMS alternative text in both builds while preserving the same Header and Logo DOM hosts. Neither fixture produces page or console errors. No production CMS value or environment is changed.

Homepage HTML remains 438,621 raw bytes with 52,853 inline CSS bytes and matches after normalizing only generated time, build ID and Next asset URLs. Page/global CMS props match exactly. Initial JavaScript adds 21 raw bytes and changes by −1 same-settings gzip byte. The existing effect-based configuration initialization and absent server-rendered logo remain unchanged; this experiment does not migrate the store or its providers.

## Analytics worker compatibility probes — discarded

Google reports substantial GTM, Google Analytics, TikTok and Facebook CPU. The repository history also records that this store returned GTM to the main thread after events failed to arrive through Partytown. Read-only source inspection and isolated HTML-response probes explored the already-installed Partytown integration, following its [event forwarding](https://partytown.qwik.dev/forwarding-events/) and [configuration](https://partytown.qwik.dev/configuration/) documentation. No source change from these probes is retained.

The worker probe kept `dataLayer.push` behavior but encountered a Criteo iframe request failure and did not reproduce the control's Facebook/TikTok loading. A narrow Criteo main-thread exception removed that error but still did not establish equivalent downstream requests. A native worker-startup variant attempted the missing scripts but encountered cross-origin fetch and worker/service-worker errors. These local 30-second compatibility observations are not valid PSI candidates or a full analytics audit. A performance score obtained by breaking the event pipeline would not meet the task. The original tracking loader, timing, container and consent behavior remain in place.

## Skill trial feedback

- The skill correctly prevented transferring Elux's font/configuration recipe to a different foundation. However, initial triage dismissed icons because a sprite already existed. Inspect actual bytes and usage even when an optimization is already present; the measured 147 KB network sprite became a useful later hypothesis.
- Installed-version inspection matters: this FastStore core uses Next 16.2.11 but does not expose its CSS postprocessor option. A matching Next version alone does not establish configuration support.
- Project setup guidance and the actual build runner disagree about requiring Yarn; the baseline should document the working invocation.
- Scope friction: the trial initially carried Elux's separate human-approval patch rule into Torra. That was too broad. The skill says to follow the current repository's policy, and the task already authorizes reversible performance work in this Torra PR. After checking local supported paths, a minimal opt-in forwarding extension can be evaluated here. The history's approval in another store neither authorizes nor prohibits this store's change by itself.
- The skill should explicitly prompt a native-nesting compatibility check when the existing styling pipeline emits modern nested CSS. A successful build and removed blocking links did not prove complete critical rules in this trial.
- Cross-manager lockfiles need an actual frozen install with the deployment manager: Bun's alias export passed Bun and failed Yarn until normalized.
- Installation hooks should also be checked with only the files available in a dependency build layer; a clean full checkout alone did not expose the added hook's dependency on `scripts/`.
- A green deployment is not delivery evidence: the first successful CSS preview lacked the forwarding patch and still blocked on external CSS. The skill's emitted-output check caught that before reporting an inlining improvement. Cached partial patches also require idempotent application tests; numbering alone did not fix ambiguous context in the pre-existing password patch.
- Drawer/portal timing needs first-open animation and input-latency checks as well as SSR/settled screenshots. The trial caught an omitted opening transition and then rejected a revision that preserved animation but worsened mobile interaction latency.
- Portal optimization must also preserve document order and keyboard navigation. An immediate nested portal preserved animation and stacking but changed Tab/Shift+Tab order; retaining the existing effect order fixed that regression without restoring the redundant closed subtree mount.
- A section already lazy in the CMS is not automatically safe to split with a null module fallback. Core removes its viewport placeholder before a new chunk arrives; fast scrolling exposed a brief empty section and large extra shifts despite identical SSR and settled screenshots. Preserve its actual loading UI or keep small static sections eager.
- Verify public assets after the canonical build. FastStore CLI 4.4.0 filters directories by filename suffix as well as files: `public/sprites/` is skipped, then the final copy from generated `public` deletes that local directory. A successful build and correct pre-build files were insufficient. Flat `.svg` paths use the existing supported copier without a CLI patch.
- A returned PSI score and empty `runtimeError`/`runWarnings` fields are insufficient to classify a run as clean. Inspect the console-error audit and actual document requests; this trial found network timeouts and repeated homepage navigations in scored reports. Keep degraded runs visible and qualify their interpretation instead of selecting favorable samples.
- A URL shared by an offscreen banner and a visible mosaic does not identify which link initiated prefetch. Verify the remaining request after a narrow change, and measure cold taps before retaining an automatic-prefetch reduction; the broad opt-out saved bytes but added about 1.5 seconds to the first hero navigation in one paired diagnostic.
- Match the deployed provider as well as CMS props. The same autocomplete flag used a local VTEX fallback but configured Algolia in the public environment. Enabled-provider fixtures are useful, but public request and cold-first-search checks remain necessary; local fallback SSR/CSS savings cannot be credited to a public branch that already renders CMS terms.
