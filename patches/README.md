# FastStore patches

Core patches are tied to 4.10.2 and use patch-package's numbered sequence (one number per patch; two patches must never share a number). `001+password-preview` skips the store password gate for Deco preview (`?__draft=` with any value, including `off`, and cookie `__deco_draft`) and for `?disablepw` (cookie `__fs_disablepw`). Its unchanged context includes the method and the development-mode condition so an already-applied patch cannot match its own inserted `return false` branch.

`002+main-landmark` wraps the page sections (between the global header and footer sections) of `RenderSections` in a single `<main id="main-content">`, so page content sits inside a landmark for screen readers. The email-capture lock selector in `src/sdk/email-capture/rules.ts` targets the children of that `<main>`.

The former `002+critical-css` was removed when the CLI moved to 4.9.2. Core 4.10.2 `next.config.js` still builds its own `experimental` object and does not forward `experimental.optimizeCss`. This store keeps `optimizeCss: false` in `discovery.config.js` because the Beasties pass blocked the event loop on large PLPs. Do not restore that hunk unless the experiment is explicitly turned back on and rechecked.

The perf patches were numbered 002–004 on the perf branch and moved to 003–005 when `002+main-landmark` landed on `main` (the files touched do not overlap, so order between them does not matter). After pulling a renumbering, reinstall (`yarn install --force --frozen-lockfile`) so patch-package re-applies the set from scratch.

The project `build` script applies patches with `--error-on-fail` before FastStore generates `.faststore/`. The CLI copies the installed Core template during generation, so build-time application is required in addition to `postinstall`. Recheck patch application whenever upgrading FastStore.

`003+drop-unused-native-sections`, `004+ui-dynamic-import-exports`, `005+jwt-without-buffer`, the `@faststore/components` patch and the `@faststore/api` patch are described below.

## Core 4.10.2: `parseJwt` without `Buffer`

`src/utils/getCookie.ts` holds both `getCookie` (used by client analytics, so it is in `_app`) and `parseJwt`, which decoded with `Buffer.from(…, 'base64')`. Any `Buffer` reference makes webpack inject the Node `buffer` polyfill (plus `base64-js` and `ieee754`) into the module, so every page shipped it even though the client never calls `parseJwt`. `005+jwt-without-buffer` decodes with `atob` + `TextDecoder` (global in browsers and in Node 16+), converting base64url to base64 first because `atob`, unlike `Buffer`, rejects `-`/`_`. Measured on the home build: `_app` 46.7 KB → 37.8 KB gzip, together with the two store changes in the same commit (`src/fonts/WebFonts.tsx` loads its head markup only on the server, and `discovery.config.js` drops `redirects` from the client bundle). Regenerate on upgrade with `npx patch-package @faststore/core --append jwt-without-buffer` if Core still references `Buffer` there.

## Core 4.10.2: native sections loaded with `next/dynamic`

Core's section registries (`src/components/cms/{global,home,plp,search}/Components.ts`) import the native Alert, Navbar, RegionBar, RegionPopover, Hero, Incentives, ProductShelf, Breadcrumb and ProductGallery sections **statically**. Their `section.module.scss` files pull in dozens of `@faststore/ui` component sheets, so every home/PLP/search page shipped a ≈320 KB (raw) render-blocking stylesheet for sections this store never renders — the store's own sections replace all of them, and no CMS content references those keys (checked in `.deco/blocks`, `src/server/vendor/deco-blocks.json` and the live `__NEXT_DATA__` of home, PLP and search on 2026-10-27).

The patch turns those imports into `next/dynamic` (SSR kept on). Registry keys are unchanged (`getComponentKey` falls back to the same names), so if a native section is ever added in the CMS it still renders server-side; its CSS is just loaded with its chunk instead of on every page. Measured on the home page: 4 stylesheets / 699 KB raw → 2 / 253 KB raw.

Static imports of the same sections elsewhere in Core (PDP `pages/[slug]/p.tsx`, the LandingPage template, search components that reuse the Navbar SCSS) are untouched. Regenerate the patch on every FastStore upgrade: edit the four files under `node_modules/@faststore/core`, run `npx patch-package @faststore/core --append drop-unused-native-sections`, and remove any `@generated/*` hunks from the result (the build's codegen writes there).

## Components 4.10.2: `@faststore/ui` built from source on the client

`@faststore/components` (re-exported by `@faststore/ui`) ships as a single 273 KB module, `dist/es/index.mjs`. Webpack tree-shakes unused exports, but it cannot split one module across chunks: every component used on any page (PDP, PLP, account, cart…) stayed in that module, and since Core's `_app` imports `UIProvider` from it, all of it shipped in `_app` on every page — 175 KB raw / 47 KB gzip, almost the whole library.

The patch points the package's `import` condition at `src/index.ts` (one module per component, plus `sideEffects: false`), so each page's chunks only carry the components it uses. `discovery.config.js` lists the package in `experimental.transpilePackages` so Next compiles the TSX. A `node` condition keeps the server (SSR and page-data collection) on the prebuilt `dist/` files, because Node cannot strip types from files under `node_modules`. `react-dropzone` is a devDependency bundled only into `dist/`, so `src/molecules/Dropzone/Dropzone.tsx` keeps its types and re-exports the runtime component from `dist/es/index.mjs`. Measured on the home build: `_app` 336 KB raw / 95.6 KB gzip → 155 KB / 46.8 KB; local Lighthouse mobile 82–88 → 89–90.

## Core 4.10.2: `webpackExports` on dynamic `@faststore/ui` imports

Core loads 26 UI components as `import('@faststore/ui').then((mod) => mod.X)`. Webpack cannot tell which export such a call reads, so it treats the whole namespace as used and each of those async chunks would carry every component. `004+ui-dynamic-import-exports` adds `/* webpackExports: ["X"] */` to each call (Navbar, BannerText, Toast, RegionModal, RegionSlider, CartSidebar, FilterSlider, SearchInput and ProductShelf). It only matters together with the components patch above. On upgrade, recheck with `grep -rn "import(.*'@faststore/ui')" node_modules/@faststore/core/src` and regenerate with `npx patch-package @faststore/core --append ui-dynamic-import-exports`.

## API 4.10.2: Intelligent Search pagination without `before`/`after`

Observed on 2026-10-26 (store outage reported from ~16:45 BRT; VTEX published no notice, so the exact change time is unknown): Intelligent Search `GET /api/intelligent-search/v1/product-search/…` returns `pagination: { count, perPage }` for the `torratorra` account, while the legacy `/api/io/_v/api/intelligent-search/product_search/…` endpoint and other accounts (e.g. `brandless`) still return `before`/`after`/`current`/…. `@faststore/api` (4.4.0 through 4.10.2) reads `pagination.after.length` in `StoreSearchResult.products` and `Query.allProducts`, so every `search` query threw `Cannot read properties of undefined (reading 'length')`: PLP SSR returned 500 and `ClientManyProductsQuery` / `ClientProductGalleryQuery` returned an empty 500. PDPs were unaffected because the `product` resolver does not read `pagination`.

The patch keeps the original logic when `before`/`after` are present and otherwise derives `hasNextPage` / `hasPreviousPage` from `recordsFiltered` and the requested page/offset. It edits both `dist/es/index.mjs` and `dist/cjs/index.js`. Remove it once an upstream `@faststore/api` release handles the new shape, and re-check it (or regenerate it with `npx patch-package @faststore/api`) on every FastStore upgrade — the file name pins version 4.10.2.
