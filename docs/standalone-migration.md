# Standalone performance migration

Migrate Torra from the FastStore-generated runtime to a root-owned Next.js 16 /
React 19 application with full App Router and React Server Components, while
preserving the existing Deco CMS, Algolia product listing, VTEX integrations,
editor preview, branding and commerce behavior.

The migration stays in one PR targeting `main`, on
`codex/standalone-performance-migration`. Each implementation iteration is
committed and pushed to this branch, then measured on its matching WebOps preview
retrieved through GitHub's Deployments API.

## Required outcome

- Own routing, server SDK composition, GraphQL generation and root Next commands;
  remove FastStore CLI/core and `.faststore/` from build/runtime dependencies.
- Use App Router/RSC throughout, with 600-second ISR on public cacheable pages
  and isolated dynamic preview/authenticated behavior.
- Preserve the current store-specific product rendering choices and Deco
  content/schema contracts.
- Use one Tailwind v4 stylesheet, brand theme utilities and standard spacing
  scales; remove Sass, component CSS Modules, generated vendor styling and DaisyUI
  component classes. Preserve the closest practical visual appearance.
- Load GTM through `next/script` with the existing consent contract and one
  engagement gate (first interaction or 60-second fallback). The fallback never
  grants consent. GA remains owned by GTM; visits ending before loading may be
  unreported.
- Obtain one valid Google PSI mobile homepage Performance score strictly above
  90 on the final pushed commit's WebOps preview, with normal content and scripts.

## Initial baseline

The migration starts from main commit
`3562f1aa624a7d0e237e266a9c7e068bc62c7658`. Its reported GitHub deployment is
`6331049791`, with preview
`https://sfj-547bfc4--torrafaststore.preview.vtex.app`.

The initial source uses FastStore CLI/core 4.4.0 and React 18, with `.faststore/.next`
as the served output. Deco adapters override the historical Content Platform
configuration; the current CMS must be determined from executable behavior.

The baseline measurement and its exact deployment are recorded in
[iteration 000](performance/iteration-000-baseline.md). Its mobile Performance
score was **28**; it does not certify the standalone candidate.

## Implementation round 1

PR: <https://github.com/agencia-e-plus/faststoretorra/pull/337> (draft).

- Root Next.js 16 / React 19 commands, App Router routes, native HTTP handlers,
  local FastStore SDK/API composition and GraphQL generators are implemented.
- Public homepage, search shell, landing, collection and product routes use
  600-second ISR. GraphQL results are converted to plain objects at the RSC
  boundary; private sessions, auth and drafts do not enter public page props.
- The existing Deco runtime, blocks, section contracts and redirects are
  retained. Every section key used by current CMS entries is registered.
  The dev-only editor watcher is excluded from production tracing.
- The root Tailwind v4 sheet replaces app Sass, CSS Modules, generated styling
  and DaisyUI. Static sections remain server-rendered; browser behavior lives in
  client boundaries. Existing CMS-authored vendor CSS/HTML remains external
  content, not a replacement app stylesheet or component-style bridge.
- Local Lato WOFF2 faces preserve font weights without Google Fonts requests.
  Header geometry and the CMS logo exist in initial HTML; only the first
  homepage hero is promoted to eager/high priority.
- Script injection uses Next Script, including existing CodePlayer JS and HiBot.
  The existing GTM ID and commerce-event contracts are retained through an owned
  analytics transport with separate provisional analytics/marketing eligibility.

### Unresolved consent integration — not production-ready

No functioning storefront CMP or consent emitter was found in the original Torra
repository. The original GTM loader was immediate. The migration's provisional
`torra:consent-change` seam starts denied, and currently has no real consent
source. It is **not** an implemented CMP and must not be used to claim a valid
performance win from permanently disabled tracking.

The owner must confirm whether the approved consent experience is inside GTM or
whether a storefront consent UI/integration is required. Complete saved-choice
replay, vendor consent synchronization, revocation and normal-visitor testing
under that decision before accepting a PSI result. The engagement fallback
remains 60 seconds and never grants consent.

### Validation so far

Production generation/build and TypeScript pass. Focused tests cover CMS/draft,
persisted GraphQL requests, cart input, preview protection, logout domains,
template selection, RSC serialization and analytics transport.

Local production browser checks passed at mobile and desktop sizes for `/`,
`/s?q=camisa`, `/infantil`, `/calcados` and `/tendencia-acessorios`. Search sorting
and category filters update results and URLs. A currently discoverable PDP
supports selecting size M, adding one item to the anonymous cart and removing it
back to empty. No purchase, login, customer-form submission or production merge
was performed. The configured legacy sample PDP is no longer a useful live
product fixture; select one from current search results for future checks.

The mobile homepage check observed 600-second cache headers, the eager hero,
working local fonts, header/footer, no page/network errors and zero layout shift
in that local run. This is diagnostic evidence, **not Google PSI certification**.

## Validation record

### Build portability follow-up

The first implementation commit, `e98d74b148590d5683b4a0be74c6449d491dea8b`,
failed WebOps check `102161887708` at `2026-09-08T17:20:28Z`. GitHub returned
empty build output and no deployment for that SHA, so there is no candidate
preview or PSI score for it. The failed step's WebOps log is needed to establish
the cause.

A local audit found that the new production build required Bun, unlike the
previous Node/Yarn-compatible build. The follow-up removes this requirement from
GraphQL generation and the production build chain. This is a confirmed portability
fix, not a confirmed diagnosis of the remote failure.

The full production build passed under Node `24.20.0` with Bun excluded from
`PATH`. All 67 tests (717 assertions) and the migration source audit passed again.
Browser fixtures also verified the consent/engagement gate, single GTM loading
across navigation, and both consented and denied 60-second fallback cases with
tracking requests intercepted. These fixtures do not replace real CMP validation.

### Clean Yarn build regression

The next commit, `f35a1931a1464b7ac5751f136a117290ca4afdd9`, also failed WebOps
check `102166142248` at `2026-09-08T17:34:12Z`, without attached logs or a
deployment. A clean archive of that commit reproduced a concrete build failure
under Node `24.14.0` and Yarn `1.22.22`: GraphQL generation could not import
`@faststore/diagnostics` from `@faststore/api`.

The API declares diagnostics as a required peer. Bun installed that peer
automatically, masking its absence from the application's direct dependencies;
Yarn Classic did not. Declaring `@faststore/diagnostics@4.4.0` explicitly made the
isolated checkout's full production build pass. The package must remain a direct
runtime dependency rather than being inferred from a developer's existing install.

The `Standalone build` GitHub workflow now checks a clean Linux checkout with
Node `24.14.0`, frozen Yarn `1.22.22` installation, migration boundary checks and
the full generation/build chain. It uses read-only repository permissions and
does not deploy. Its result supplements, but does not replace, the exact commit's
WebOps deployment check and preview verification.

For each candidate, retain the pushed and deployed SHA, deployment/status IDs,
preview URL, PSI requested/final URL, measurement time, raw Performance score and
relevant metrics. A protection page, unrelated deployment, API failure or old
commit's score cannot certify the candidate.

Validate production build/generation, representative CMS and commerce routes,
preview isolation, responsive layouts, assets, hydration and analytics behavior.
Update this document with the final implementation and measured result before
handoff. Production merge/release is separate from the preview migration.
