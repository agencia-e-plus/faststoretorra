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

Status: local delivery benefit verified; public preview measurement pending.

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
- `/infantil`, `/s?q=Pitikinho`, `/institucional/quem-somos`, `/clique-e-retire`, `/password-protection` and an available product PDP return 200 in both versions with matching headings/content and no page errors. `/cupons` returns the same 404 in both controls and is recorded as an unavailable route, not a pass.
- The empty cart opens with identical content and search submit reaches the same query route. Additional preview interaction checks remain part of handoff.

Public baseline: [Google PSI mobile run](https://pagespeed.web.dev/analysis/https-torrafaststore-vtex-app/l5uqbvjl13?form_factor=mobile), Lighthouse 13.4.1, Moto G Power / Slow 4G, **43** Performance, FCP 2.9 s, LCP 9.2 s, TBT 890 ms, CLS 0.022, Speed Index 7.1 s. This valid report has no runtime error or run warning.

Independent applied-throttling DevTools control: LCP 3,850 ms = TTFB 263 + resource load delay 522 + resource duration 2,243 + render delay 822 ms. The four blocking stylesheets include a largest sheet completing at 3,427 ms. These observed timings are separate from PSI's simulated 9.2 s LCP. Google reports 1,738 ms first-party CPU and substantial GTM/pixel CPU; tracking is preserved in this experiment.

To disable: revert only the registry import changes. No CMS or runtime configuration rollback is needed.

## Skill trial feedback

- The skill correctly prevented transferring Elux's fonts/sprite/configuration recipe to an already different foundation.
- Installed-version inspection matters: this FastStore core uses Next 16.2.11 but does not expose its CSS postprocessor option. A matching Next version alone does not establish configuration support.
- Project setup guidance and the actual build runner disagree about requiring Yarn; the baseline should document the working invocation.
