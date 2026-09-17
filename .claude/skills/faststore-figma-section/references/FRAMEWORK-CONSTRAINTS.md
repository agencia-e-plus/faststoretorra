# FastStore framework constraints — cheat sheet

> Lessons learned the hard way across VTEX FastStore v4 storefront sessions. Each
> entry is a constraint that, if violated, costs at least one round-trip refactor or
> breaks the dev server. Load this file before any task that touches the framework
> boundary (cart, session, public/, .faststore/, native sections, persistence).
>
> Framework-level — applies to any FastStore v4 project.

---

## `public/`

- **Only top-level files are served.** The FastStore CLI copies `public/*` (one level
  deep) into `.faststore/public/` at dev/build startup. **Subdirectories are silently
  dropped** — `public/icons/Foo.svg` will 404. Put assets at the project root:
  `public/Foo.svg`.
- **Allowlist is extension-based.** Only `svg`, `json`, `txt`, `xml`, `ico` are served.
  PNG/JPG are dropped (404). For raster assets, embed as base64 inside an SVG wrapper
  or host on a CDN.
- **Restart `yarn dev` after adding a new file.** Hot reload does not re-copy
  `public/`. New icons/sprites need a server restart.

## `@faststore/core` `exports` field

- Only four entry points resolve: `.`, `./api`, `./experimental`, `./experimental/server`.
- **Next.js bundler enforces this strictly.** Direct subpath imports like
  `@faststore/core/src/sdk/cart` are rejected at build time.
- To customize state the framework owns (cart, session): create a parallel store via
  `@faststore/sdk`'s `createCartStore` / `createSessionStore` with the **same
  namespace** (`fs::cart` / `fs::session`). Both stores share IDB; sync the
  framework's in-memory state via `window.dispatchEvent(new Event('focus'))` after
  writes (its `persisted` decorator listens on `focus` / `visibilitychange` with a
  100ms debounce).
- Reference implementation: the project's `src/sdk/cart/index.ts`.

## `.faststore/`

- Regenerated on every `yarn dev` / `yarn build`. **Never edit, never commit.**
- If it falls into a broken state after a failed compile, the recovery is
  `rm -rf .faststore && yarn dev`. This is generally the only `rm` allowed in a
  FastStore project — every other deletion needs explicit user sign-off.

## FastStore CLI customization layout

- User `src/` is copied to **`.faststore/src/customizations/src/`** at build start —
  NOT over the framework's own `src/sdk/`. So dropping `src/sdk/cart/index.ts` will
  **not** override `@faststore/core/src/sdk/cart`.
- The only documented override paths are:
    - `src/components/index.tsx` — section registry (keys === native section name to
      replace; framework's Layout passes native default props to whatever component
      lives under each key)
    - `src/sdk/overrides/PageProvider.tsx` — page-context override
    - `src/customizations/components/*` — page-level customizations
    - `src/themes/custom-theme.scss` — theme variables and theme-level reskins
    - `src/customizations/graphql/*` — GraphQL schema extensions
- To replace native cart-store / session-store behavior, **wrap with a parallel
  store** (see entry above on `@faststore/core` `exports`).
- **Only KNOWN `src/` subtrees are copied into `.faststore/src` — a brand-new
  top-level `src/` folder is NOT.** The CLI copies `components`, `sdk`, `fonts`,
  `images`, `pages`, `plugins`, `server`, `styles`, `customizations`, `experimental`,
  `typings`, `utils`, etc. Create a new top-level dir (e.g. `src/mocks/`, `src/data/`,
  `src/lib/`) and the `src/*` path alias (`.faststore/tsconfig.json` maps `src/* →
src/*` = `.faststore/src/*`) can't resolve it → **`yarn build` fails with
  `Type error: Cannot find module 'src/<newdir>/…'`** even though the file exists and
  `npx tsc` / the dev server may not flag it. Fix: co-locate the module **under an
  already-copied subtree** (e.g. `src/components/sections/<Owner>/data/…`) and import
  it with a **relative** path, not a `src/` alias. `.json` imports type-check fine
  (`resolveJsonModule` is on). (Incident 2026-07-14: `src/mocks/pdp-product-data.json`.)

## Section registry

- `src/components/index.tsx` is **default export only**. Object keys must match:
    - the `"$componentKey"` in the matching `cms/faststore/components/cms_component__*.jsonc`
    - the `name` field in `cms/content/*.json` content entries
- Native section names (e.g. `Navbar`, `CartSidebar`) registered in this file
  **replace** the native component. The framework's Layout still calls the slot;
  whatever component sits at that key gets rendered with the native default props.
- Setting a key to a no-op component (`() => null`) effectively hides the native
  section without a CMS push.

## CMS schema vs content

- **Two separate flows, never confuse them** (v4 / Content Platform):
    - Schema (field definitions, branch-GLOBAL): `cms/faststore/components/*.jsonc` +
      content-type allow-lists → **generate → flatten → upload**, driven by the
      `faststore-cms-content-push-v4` skill's bundled `scripts/gen-schema.py` →
      `scripts/flatten-custom-components.mjs` → `scripts/upload-schema.py` (pexpect
      drivers — the raw `vtex content generate-schema`/`upload-schema` are interactive and
      silently take the default No when piped). Never skip the flatten (must print "SAFE
      TO UPLOAD") or the Admin form shows no editable fields.
    - Content (rendered props, branch-scoped): `cms/content/*.json` → the same skill's
      `scripts/cp-push-content.mjs` (`--branch <name>`). **Content lives remotely** —
      local edits don't affect the running app until pushed + restarted.
- Hand-editing `cms/faststore/schema.json` is forbidden (regenerated). The jsonc is the
  supported input.
- **A dropdown enum option with an empty-string value (`""`) does NOT persist in the CP
  Admin** — the form renderer treats `""` as "no selection", so selecting it is a no-op
  (keeps the previous value / default). Use a **non-empty sentinel** (`"none"`) and have
  the component check for the real values, not truthiness (`kind === "buy" || kind ===
"view"`, NOT `kind && kind.length`). (Incident 2026-07-14: PDP `crossSellingKind`.)
- **A slugless page entry (generic `pdp`/`plp` with no `slug`) is not matched by the
  content push's GET-first dedup → each push CREATES A NEW entry (duplicate).** Symptom:
  `✚ not found → creating new entry` on every push of a generic pdp. Target the real
  entry explicitly with `--entry <entryId>` (or clean up dupes with `--delete`). Two
  generic entries of the same type also risk the runtime `Multiple content defined…` 500.

## IDB persistence

- Cart key: `fs::cart`. Session key: `fs::session`. Object store: `keyval-store /
keyval` (default `idb-keyval`).
- The SDK's `persisted` decorator hydrates on mount and re-hydrates on `focus` and
  `visibilitychange` events (100ms debounce). Cross-tab writes converge on tab focus.
- To make a parallel local store re-hydrate after the framework writes (e.g. after
  add-to-cart from a PDP), dispatch a `focus` event from the project's parallel
  store wrapper.

## Fonts

- Live in `src/fonts/`. The CLI copies them at startup. **Restart `yarn dev` after
  adding a font.**

## Things that require `yarn dev` restart (no HMR)

- New asset in `public/` (icon, font, image).
- New `<symbol>` in `public/icons.svg`.
- New `gql()` operation (codegen runs at startup).
- Change to the GraphQL schema (`src/graphql/*`).
- `discovery.config.js` change.
- New file referenced by the section registry (`src/components/index.tsx`).

## Things that DO hot-reload

- TSX / TS source files (components, hooks, sections).
- SCSS module changes.
- `cms/faststore/components/*.jsonc` edits (re-generate after a batch).

## Native section overridability

- The list of overridable sections changes per framework version. Cross-check
  `node_modules/@faststore/core/index.ts` and the catalog in `HOOKS-LEDGER.md`
  before assuming a section accepts `getOverriddenSection`. `CartSidebar` notably is
  **not** overridable — replace via the section-registry pattern above.

## Common foot-guns

| Foot-gun                                          | Symptom                                                                                                                                                                                                  | Avoidance                                                                                                                                |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `public/icons/Foo.svg`                            | 404 in dev/prod                                                                                                                                                                                          | Move file to `public/` root                                                                                                              |
| Subpath import `@faststore/core/src/...`          | "Module not found" at compile                                                                                                                                                                            | Use a parallel store + IDB sync                                                                                                          |
| Calling `rm Todas-Seguras.svg` on macOS           | Wrong-case match deletes a sibling file                                                                                                                                                                  | Never `rm` against project files                                                                                                         |
| Adding SCSS rule under wrong cascade layer        | Specificity fights with `@layer theme`                                                                                                                                                                   | Wrap custom styles in `@layer components`                                                                                                |
| HMR after icons sprite change                     | Icon doesn't appear until manual restart                                                                                                                                                                 | Restart `yarn dev` after `public/icons.svg` edits                                                                                        |
| `yarn build` run WHILE `yarn dev` is running      | Stale `.faststore` mirror → bogus "Module not found"/ENOENT for files that exist; whole `src/customizations` bundle fails so sections (e.g. the navbar) silently don't render — and **no console error** | `rm -rf .faststore .next` then restart `yarn dev`. Prefer stopping the dev server before `yarn build`, or expect to clean+restart after. |
| `useCart_unstable` does not exist                 | Plan asks for live cart state                                                                                                                                                                            | Parallel `createCartStore` + `useSyncExternalStore`                                                                                      |
| `useUpdateItemsQuantity_unstable` does not exist  | Plan asks for qty edit                                                                                                                                                                                   | Parallel `cartStore.updateItemQuantity()` + focus dispatch                                                                               |
| `useBuyButton` item missing fields                | local `tsc` passes, `yarn build` (WebOps) fails type-check                                                                                                                                               | Build the **full** `CartItem` shape (see below)                                                                                          |
| Custom `useQuery_unstable(gql…)` `data` access    | `Property 'x' does not exist on type 'unknown'` in `yarn build`                                                                                                                                          | Cast `data` to your query's result type before reading                                                                                   |
| Global section name-swap (`Footer: FooterCustom`) | `[object Object]` / wrong render — remote content props collide with your prop names                                                                                                                     | Guard prop types (`typeof logo === 'string'`); your component receives the **remote** content props                                      |

## Production build (`yarn build`) catches what local `tsc` misses

`npx tsc --noEmit` against the repo uses a **relaxed** view; the WebOps build runs the real
`faststore build` → `next build` type-check against the **generated** types and is stricter.
**Always run `yarn build` before pushing** (golden rule), and especially after touching cart
or custom-query code. Two recurring failures:

- **`useBuyButton_unstable` CartItem must FULLY match the generated `CartItem` /
  `CartProductItem`.** Easy-to-miss required fields: offer-level **`priceWithTaxes`** +
  **`listPriceWithTaxes`**; `itemOffered` **`unitMultiplier`**, **`isVariantOf.skuVariants`**
  `{activeVariations, slugsMap, availableVariations}`, and **`additionalProperty.propertyID`**.
  Build one shared `toCartItem()` helper and reuse it everywhere (shelf card, kit, buy-together)
  so the shape stays correct in one place — and select all those fields in the products query.
- **A custom `gql()` + `useQuery_unstable` returns `data: unknown`.** Cast it
  (`const typed = data as { search?: { products?: … } }`) before property access, or the
  build fails on `Property '…' does not exist on type 'unknown'`.

(Incident 2026-06-21: a custom shelf's `useBuyButton` items shipped fine in dev but failed the
WebOps Docker build on `unitMultiplier` / `priceWithTaxes` — blocking the whole deploy.)

## Local verification foot-guns (why a section can look empty on localhost)

- **The BFF 500s for all product/session GraphQL without a live session.** On the local dev
  server (and even a local prod build) `ClientManyProductsQuery`, `ValidateSession`, etc. return
  500 when there's no authenticated VTEX session — so **any product shelf renders nothing
  locally**, native ProductShelf included. This is environmental, not a bug in your section.
  Verify product-backed sections on the **WebOps branch deploy**, not localhost. Confirm the
  component received data via `window.__NEXT_DATA__.props` before blaming your code.
- **`yarn build` occasionally exits 1 during "Collecting page data" with no error message.** A
  Next worker flake, not a real failure — **retry once**; it usually passes. A genuine build
  error always names a file/type/line. Don't start editing code to "fix" a message-less exit-1
  until a retry also fails.
- **Figma MCP tools are not callable from subagents.** `get_metadata` / `get_design_context` /
  `get_screenshot` / `download_assets` only work in the main loop (auth lives there). Extract all
  design context **inline** in the main session; only fan out the BUILD phase to subagents (they
  Read the spec you wrote, not Figma). See Phase 1/Phase 4 and `SECTION-CSS-PATTERNS.md`.
