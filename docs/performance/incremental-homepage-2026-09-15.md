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
4. **Font delivery has limited remaining byte opportunity.** Fonts already use Google Lato 400/700/900 with nonblocking stylesheet loading and three Latin WOFF2 files totaling 41,872 resource bytes. Icons already use an external SVG sprite. Neither calls for copying the Elux asset work.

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

Independent applied-throttling DevTools control: LCP 3,850 ms = TTFB 263 + resource load delay 522 + resource duration 2,243 + render delay 822 ms. The four blocking stylesheets include a largest sheet completing at 3,427 ms. These observed timings are separate from PSI's simulated 9.2 s LCP. Google reports 1,738 ms first-party CPU and substantial GTM/pixel CPU; tracking is preserved in this experiment.

To disable: revert only the registry import changes. No CMS or runtime configuration rollback is needed.

## Experiment 2: supported Next HTML postprocessor, opt-in Core forwarding

Hypothesis: the four CSS downloads delay first paint despite SSR hero markup. Activate the installed Next Pages Router `optimizeCss` postprocessor through a minimal Core 4.4.0 configuration-forwarding hunk. Predict inlined document-matching rules, no active render-blocking local stylesheet links/preloads, and complete deferred stylesheets/no-JavaScript fallbacks. The timing hypothesis is weakened if the same main-thread/image cost still determines paint; missing dynamic-state CSS or changed layout is a reason to revise/discard.

The patch is version-bound and inert without explicit `experimental.optimizeCss`; the Torra discovery configuration opts in. The exact `critters` alias to `beasties@0.5.4` is compatible with the installed Node/CommonJS postprocessor. This is a paired configuration/dependency experiment, not a stylesheet purge. The unrelated existing password patch stays unchanged. Maintenance and removal conditions are in [patches/README.md](../../patches/README.md).

Status: optimized production build and local delivery/behavior checks passed. The registry-only production output is retained separately for attributable comparisons; public preview timing remains pending.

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
- The numbered patch sequence passed twice each against exact Core 4.4.0 fixtures in pristine, password-only and previously combined states. Each ends with one password declaration and one CSS-forwarding entry. Full builds starting with both prior hunks and with pristine Core also passed (67.9 / 66.8 s); both apply the patches before generation. The generated Next configuration enables `optimizeCss` again. Actual remote delivery still requires the next preview check.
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

Public preview measurement remains pending. Reverting this single component change disables the experiment.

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

## Skill trial feedback

- The skill correctly prevented transferring Elux's fonts/sprite/configuration recipe to an already different foundation.
- Installed-version inspection matters: this FastStore core uses Next 16.2.11 but does not expose its CSS postprocessor option. A matching Next version alone does not establish configuration support.
- Project setup guidance and the actual build runner disagree about requiring Yarn; the baseline should document the working invocation.
- Scope friction: the trial initially carried Elux's separate human-approval patch rule into Torra. That was too broad. The skill says to follow the current repository's policy, and the task already authorizes reversible performance work in this Torra PR. After checking local supported paths, a minimal opt-in forwarding extension can be evaluated here. The history's approval in another store neither authorizes nor prohibits this store's change by itself.
- The skill should explicitly prompt a native-nesting compatibility check when the existing styling pipeline emits modern nested CSS. A successful build and removed blocking links did not prove complete critical rules in this trial.
- Cross-manager lockfiles need an actual frozen install with the deployment manager: Bun's alias export passed Bun and failed Yarn until normalized.
- Installation hooks should also be checked with only the files available in a dependency build layer; a clean full checkout alone did not expose the added hook's dependency on `scripts/`.
- A green deployment is not delivery evidence: the first successful CSS preview lacked the forwarding patch and still blocked on external CSS. The skill's emitted-output check caught that before reporting an inlining improvement. Cached partial patches also require idempotent application tests; numbering alone did not fix ambiguous context in the pre-existing password patch.
- Drawer/portal timing needs first-open animation and input-latency checks as well as SSR/settled screenshots. The trial caught an omitted opening transition and then rejected a revision that preserved animation but worsened mobile interaction latency.
- A section already lazy in the CMS is not automatically safe to split with a null module fallback. Core removes its viewport placeholder before a new chunk arrives; fast scrolling exposed a brief empty section and large extra shifts despite identical SSR and settled screenshots. Preserve its actual loading UI or keep small static sections eager.
