# FastStore patches

Core patches are tied to 4.10.2 and use patch-package's numbered sequence. `001+password-preview` skips the store password gate for Deco preview (`?__draft=`, cookie `__deco_draft`) and for `?disablepw` (cookie `__fs_disablepw`). Its unchanged context includes the method and the development-mode condition so an already-applied patch cannot match its own inserted `return false` branch.

`002+critical-css` was removed when the CLI moved to 4.9.2. Core 4.10.2 `next.config.js` still builds its own `experimental` object and does not forward `experimental.optimizeCss`. This store keeps `optimizeCss: false` in `discovery.config.js` because the Beasties pass blocked the event loop on large PLPs. Do not restore that hunk unless the experiment is explicitly turned back on and rechecked.

The project `build` script applies patches with `--error-on-fail` before FastStore generates `.faststore/`. The CLI copies the installed Core template during generation, so build-time application is required in addition to `postinstall`. Recheck patch application whenever upgrading FastStore.

`002+drop-unused-native-sections` and the `@faststore/api` patch are described below.

## Core 4.10.2: native sections loaded with `next/dynamic`

Core's section registries (`src/components/cms/{global,home,plp,search}/Components.ts`) import the native Alert, Navbar, RegionBar, RegionPopover, Hero, Incentives, ProductShelf, Breadcrumb and ProductGallery sections **statically**. Their `section.module.scss` files pull in dozens of `@faststore/ui` component sheets, so every home/PLP/search page shipped a ≈320 KB (raw) render-blocking stylesheet for sections this store never renders — the store's own sections replace all of them, and no CMS content references those keys (checked in `.deco/blocks`, `src/server/vendor/deco-blocks.json` and the live `__NEXT_DATA__` of home, PLP and search on 2026-10-27).

The patch turns those imports into `next/dynamic` (SSR kept on). Registry keys are unchanged (`getComponentKey` falls back to the same names), so if a native section is ever added in the CMS it still renders server-side; its CSS is just loaded with its chunk instead of on every page. Measured on the home page: 4 stylesheets / 699 KB raw → 2 / 253 KB raw.

Static imports of the same sections elsewhere in Core (PDP `pages/[slug]/p.tsx`, the LandingPage template, search components that reuse the Navbar SCSS) are untouched. Regenerate the patch on every FastStore upgrade: edit the four files under `node_modules/@faststore/core`, run `npx patch-package @faststore/core --append drop-unused-native-sections`, and remove any `@generated/*` hunks from the result (the build's codegen writes there).

## API 4.10.2: Intelligent Search pagination without `before`/`after`

Observed on 2026-10-26 (store outage reported from ~16:45 BRT; VTEX published no notice, so the exact change time is unknown): Intelligent Search `GET /api/intelligent-search/v1/product-search/…` returns `pagination: { count, perPage }` for the `torratorra` account, while the legacy `/api/io/_v/api/intelligent-search/product_search/…` endpoint and other accounts (e.g. `brandless`) still return `before`/`after`/`current`/…. `@faststore/api` (4.4.0 through 4.10.2) reads `pagination.after.length` in `StoreSearchResult.products` and `Query.allProducts`, so every `search` query threw `Cannot read properties of undefined (reading 'length')`: PLP SSR returned 500 and `ClientManyProductsQuery` / `ClientProductGalleryQuery` returned an empty 500. PDPs were unaffected because the `product` resolver does not read `pagination`.

The patch keeps the original logic when `before`/`after` are present and otherwise derives `hasNextPage` / `hasPreviousPage` from `recordsFiltered` and the requested page/offset. It edits both `dist/es/index.mjs` and `dist/cjs/index.js`. Remove it once an upstream `@faststore/api` release handles the new shape, and re-check it (or regenerate it with `npx patch-package @faststore/api`) on every FastStore upgrade — the file name pins version 4.10.2.
