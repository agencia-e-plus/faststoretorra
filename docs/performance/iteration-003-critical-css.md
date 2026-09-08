# Iteration 003 — critical CSS and deployed cart validation

## Deployed candidate

- PR #337, base `main`, branch `codex/standalone-performance-migration`.
- SHA: `d3bcfe40c37d803242488aea8b97f69f894bec5d`.
- WebOps check `102205855750`: success at `2026-09-08T19:37:51Z`.
- Deployment `6335612772`, successful status `18007869121`.
- Preview: <https://sfj-bf8d881--torrafaststore.preview.vtex.app/>.
- Clean Linux build: run `34269107703`, job `102205869515`, success.

## Google PSI mobile result

The real Google PSI website was run through Chrome DevTools, with no intercepted
storefront requests or audit-specific application behavior.

[Report](https://pagespeed.web.dev/analysis/https-sfj-bf8d881--torrafaststore-preview-vtex-app/tb3d7n961b?form_factor=mobile)
was fetched at `2026-09-08T19:39:49.625Z` using Lighthouse 13.4.1 mobile.

| Raw score / score | FCP   | LCP   | TBT   | CLS   | Speed Index |
| ----------------- | ----- | ----- | ----- | ----- | ----------- |
| 0.98 / 98         | 1.2 s | 2.1 s | 30 ms | 0.027 | 3.1 s       |

The numeric target is exceeded, but the raw Lighthouse result still warns:
“The page loaded too slowly to finish within the time limit. Results may be incomplete.”
This is not a clean acceptance run.

## Remaining deployed defect

The local browser test observed two initial cart validations followed by an idle
request count. The same test against WebOps observed 21 calls within its initial
five-second observation window and failed. The Google PSI network record contains
213 cart validations over approximately 35 seconds, including one unfinished
request. The equality guard alone has therefore not resolved the deployed loop.

Chrome's network diagnostics confirmed that every checkout cookie was rejected
with `InvalidDomain`: its Domain attribute was
`torrafaststore.vtexcommercestable.com.br`, not the preview host. Successive
responses differed only at `validated.order.orderNumber`, and no checkout cookie
was sent on subsequent requests. VTEX's resolver selects the cart from the
checkout cookie, not the order number supplied in the mutation, so it created a
fresh order form on every validation.

The HTTP adapter derived cookie normalization from the internal request URL.
The correction resolves the externally forwarded hostname before applying the
existing preview host-only cookie policy. Production-domain behavior and cookie
security attributes remain unchanged. This fixes cookie persistence rather than
masking the loop by skipping server validation. Verify deployed
add/remove/reload behavior and an idle request count after the correction.

The inline Tailwind delivery passes local mobile and desktop rendering and client
navigation checks. It removes the initial blocking stylesheet request while
retaining one authored stylesheet. The larger-HTML/independent-cache tradeoff and
unresolved CMP integration remain as recorded in iteration 002.
