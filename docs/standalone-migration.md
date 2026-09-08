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

This document starts the migration; no passing candidate score or completed
implementation is asserted by the baseline entry.

## Validation record

For each candidate, retain the pushed and deployed SHA, deployment/status IDs,
preview URL, PSI requested/final URL, measurement time, raw Performance score and
relevant metrics. A protection page, unrelated deployment, API failure or old
commit's score cannot certify the candidate.

Validate production build/generation, representative CMS and commerce routes,
preview isolation, responsive layouts, assets, hydration and analytics behavior.
Update this document with the final implementation and measured result before
handoff. Production merge/release is separate from the preview migration.
