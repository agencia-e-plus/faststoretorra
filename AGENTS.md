# Agent instructions — Torra

Start with [README.md](README.md) and the active
[migration record](docs/standalone-migration.md).

- Work in this repository. Reference repositories are read-only examples, not
  implementation targets. Set an explicit working directory for every command.
- The root-owned Next.js 16 / React 19 App Router application is the source of
  truth. Do not restore FastStore CLI/core, a generated `.faststore/` runtime,
  Pages Router compatibility wrappers, or patches to Next internals.
- Preserve Deco CMS schemas, block identities, global sections, editor preview,
  assets, redirects, and the store's Algolia/VTEX product behavior.
- Use 600-second ISR for public cacheable pages. Keep shopper, authentication and
  draft state out of public caches. Maintain WebOps protection; a draft parameter
  alone is not authorization.
- Keep static content and data loading in RSC. Add small client boundaries only
  where interaction or browser APIs require them.
- Use the single root `tailwind.css` entry with stock mobile-first utilities and
  brand `@theme` tokens. Choose the nearest normal scale, such as `w-9`, not
  `w-[37px]`. No Sass, component CSS Modules, DaisyUI, or vendor style bridges.
- Reuse Torra's existing SVG sprite/Icon system. Preserve keyboard behavior,
  focus, accessible labels and responsive geometry when changing controls.
- Preserve cart/session validation, persistence and analytics event identities.
  GA belongs to GTM; do not add a duplicate direct GA loader. Consent and the
  shared interaction/60-second loading gate are separate conditions.
- Secrets stay server-side. Never print or commit credential values or serialize
  them into client props, metadata, generated browser code or logs.
- Use Bun locally and preserve the WebOps lockfile contract. Production generation,
  build and start must also work with Node/npm/Yarn, without requiring Bun.
  Run applicable generation,
  tests, typechecking and production build before claiming completion.
- The foundation migration stays in one PR to `main`: commit, push, resolve the
  exact SHA's WebOps deployment through GitHub, then measure mobile-homepage PSI.
  Completion requires a valid Performance score strictly above 90 for the final
  deployed candidate and preserved storefront behavior. Do not merge or release
  production without separate authorization.

Read the relevant installed guides in `node_modules/next/dist/docs/` before
changing framework APIs; this repository uses Next 16 conventions.
