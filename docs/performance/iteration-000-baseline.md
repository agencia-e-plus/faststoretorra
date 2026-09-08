# Iteration 000 — pre-migration baseline

| Field                   | Evidence                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| PR                      | https://github.com/agencia-e-plus/faststoretorra/pull/337                                                           |
| Branch / base           | `codex/standalone-performance-migration` / `main`                                                                   |
| Pushed and deployed SHA | `89d5eff15288c110d3177f480437861d7388e31b`                                                                          |
| Deployment ID           | `6331542205`                                                                                                        |
| Deployment state        | `success`                                                                                                           |
| Preview homepage        | https://sfj-714bef8--torrafaststore.preview.vtex.app/                                                               |
| PSI report              | https://pagespeed.web.dev/analysis/https-sfj-714bef8--torrafaststore-preview-vtex-app/u563t70ahx?form_factor=mobile |
| Report time             | 2026-09-08 12:53:28 GMT-3                                                                                           |
| Form factor             | Mobile, emulated Moto G Power, Slow 4G                                                                              |
| Lighthouse              | 13.4.1                                                                                                              |
| Performance             | **28 / 100**                                                                                                        |
| FCP                     | 3.4 s                                                                                                               |
| LCP                     | 11.3 s                                                                                                              |
| TBT                     | 340 ms                                                                                                              |
| CLS                     | 0.982                                                                                                               |
| Speed Index             | 8.3 s                                                                                                               |
| Total transfer          | 3,091 KiB                                                                                                           |

The unauthenticated PSI API returned HTTP 429 with a zero daily quota. The
measurement above was obtained through Google's public PageSpeed Insights web
interface and its saved report, not a local Lighthouse run.

The report identifies render-blocking resources, layout shifts, LCP discovery,
image delivery, unused JavaScript (estimated 478 KiB) and unused CSS (estimated
71 KiB). The next iteration addresses the owned App Router/RSC runtime, stable
initial content geometry, one Tailwind sheet and deferred third-party execution.

This is a failing baseline. It does not certify a later migrated commit.
