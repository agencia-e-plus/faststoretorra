# Iteration 002 — hydration reduction and cart feedback diagnosis

## Deployed candidate

- PR #337, base `main`, branch `codex/standalone-performance-migration`.
- Pushed/deployed SHA: `baa0bf259ea1ab8002892f867e88675b1afa90c6`.
- WebOps check `102199130164`: success at `2026-09-08T19:13:47Z`.
- Deployment `6335166924`, successful status `18006626742`.
- Preview: <https://sfj-e4e7704--torrafaststore.preview.vtex.app/>.
- Clean Linux build: run `34267114551`, job `102199142271`, success.

## Google PSI mobile results

Both runs were performed in the real Google PSI website through Chrome DevTools,
against the same unchanged deployed homepage, without intercepted requests or
audit-specific application behavior. The second run checked variability in the
unexpected first run's LCP delay; both results are retained.

| Fetch time (UTC)         | Raw score / score | FCP   | LCP    | TBT    | CLS   | Speed Index |
| ------------------------ | ----------------- | ----- | ------ | ------ | ----- | ----------- |
| 2026-09-08T19:14:36.256Z | 0.68 / 68         | 1.7 s | 10.5 s | 30 ms  | 0.017 | 7.0 s       |
| 2026-09-08T19:18:56.396Z | 0.86 / 86         | 1.1 s | 2.4 s  | 440 ms | 0.027 | 3.5 s       |

[First report](https://pagespeed.web.dev/analysis/https-sfj-e4e7704--torrafaststore-preview-vtex-app/44agmxt894?form_factor=mobile),
[repeat report](https://pagespeed.web.dev/analysis/https-sfj-e4e7704--torrafaststore-preview-vtex-app/fe8bwmaa7p?form_factor=mobile).

Both use Lighthouse 13.4.1 and warn that the page loaded too slowly to finish
within the time limit. Neither passes acceptance.

The first run's eager, high-priority mobile hero was fetched at approximately
416–638 ms in the unthrottled trace, but first paint/LCP occurred at 2,548 ms.
Simulated LCP was 10.5 s. A separate cold-reload Chrome trace observed LCP 2.7 s;
this is diagnostic evidence, not Google PSI certification.

## Confirmed runtime defect

The first raw PSI capture contains 162 `ValidateCartMutation` requests: 161 HTTP
200 responses and one unfinished request at 34.8 s. The previous `b283bd3`
capture contains 199 calls. They recur serially approximately every 150–300 ms.

FastStore SDK optimistic validation writes any non-null validated snapshot back
to the store, which triggers validation again. The ejected cart adapter always
returned a new mapped snapshot. When the upstream resolver returned an unchanged
cart, the adapter therefore caused a request/rerender feedback loop. A functional
add/remove smoke test alone did not detect this idle-state failure.

The next candidate compares the validated cart to the current snapshot and
returns `null` when unchanged. It retains initial server reconciliation, actual
server corrections, later shopper edits and explicit revalidation. The existing
server session resolver already returns `null` for an unchanged session.

The next candidate also tests Next's experimental inline CSS delivery for the
single existing Tailwind entry. This removes a blocking stylesheet request but
adds CSS to full HTML responses and sacrifices independent stylesheet caching on
those loads. It does not introduce a second authored sheet or custom CSS rules.

## Functional evidence

Local and deployed mobile fixtures passed nested menus, Tab/Escape/focus return,
cart open/close, hero arrows/dots, deferred CMS vendor activation and the
60-second fallback. Vendor requests were intercepted only in functional fixtures.
The preview returns HTTP 200, 600-second homepage cache headers and `no-store`
health responses. Desktop menu hover, search and anonymous cart 0 → 1 → 0 passed.

`/institucional/quem-somos` has a hydration mismatch in its existing client menu:
server pathname starts null while initial client pathname uses `window.location`.
The exact previous preview reproduces it; homepage and search do not. It is a
pre-existing follow-up, not introduced by this iteration's RSC or drawer changes.

The unresolved real CMP/consent integration remains documented in the migration
record. Numeric performance results do not resolve that production-readiness gap.
