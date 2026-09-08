# Iteration 001 — standalone WebOps candidate

## Identity

| Field                        | Value                                                 |
| ---------------------------- | ----------------------------------------------------- |
| Repository / PR / base       | agencia-e-plus/faststoretorra / #337 / main           |
| Branch                       | codex/standalone-performance-migration                |
| Pushed and deployed SHA      | b283bd33c19a5aa8bc253a688ba76a200eb98692              |
| Deployment / status          | 6333952149 / 18003425116 / success                    |
| WebOps check                 | 102176855578 / success                                |
| Clean Linux build            | 34260475769 / success                                 |
| Requested and final homepage | https://sfj-e3d0904--torrafaststore.preview.vtex.app/ |
| PSI fetch time               | 2026-09-08T18:48:50.555Z                              |

## Google PSI result

Google PageSpeed Insights was opened and run through the Chrome DevTools browser.
The measurement is not a local Lighthouse substitute.

| Field                        | Value                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| Form factor                  | mobile                                                                                 |
| Lighthouse                   | 13.4.1                                                                                 |
| Raw Performance / percentage | 0.88 / 88                                                                              |
| FCP / LCP / Speed Index      | 1.8 s / 2.3 s / 4.0 s                                                                  |
| TBT / CLS                    | 320 ms / 0.027                                                                         |
| LCP                          | First mobile hero, c235d7d9-d79d-4348-b43d-9f63510a8d44-570x650px-mobile.jpg           |
| Warning                      | The page loaded too slowly to finish within the time limit. Results may be incomplete. |
| Passing acceptance?          | No: score below 91 and timeout warning requires investigation                          |

[Google PSI report](https://pagespeed.web.dev/analysis/https-sfj-e3d0904--torrafaststore-preview-vtex-app/8sytet0yvr?form_factor=mobile).

## Findings and next iteration

- Main-thread work totals 6.3 s, with 3,751 DOM elements. React's chunk accounts
  for approximately 3.65 s CPU and 2.65 s script execution in the diagnostic.
- Unused JavaScript estimate is 183 KiB. The shared CMS client chunk includes
  sections absent from the homepage and a non-tree-shakeable GraphQL document map.
- Hidden responsive header menus and duplicate search widgets still hydrate.
  Blank search terms currently mount suggestion work.
- Global CMS CodePlayer snippets load AppsFlyer, Konfidency and Sizebay directly
  after hydration, bypassing the adopted shared engagement/60-second gate.
- Slider updates mix layout writes with subsequent geometry reads.

The next candidate reduces unnecessary client boundaries and closed overlay work,
applies the existing scheduling gate to CMS JavaScript while preserving vendor
content and CMS delays, and reads slider geometry before mutating its state.

The current public homepage returns 600-second ISR headers. The mobile hero,
header/footer, local fonts and single application stylesheet load. Existing
Deco content and store-specific product rendering are retained.

GTM's provisional consent seam still has no real CMP emitter. This is explicitly
not a production-ready consent integration or a valid tracking-off performance
win. Vendor consent decisions and normal-visitor validation remain required.
