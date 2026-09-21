# FastStore Storefront — Development Guide

A project-agnostic guide for developing a **VTEX FastStore** storefront in this repo.
It describes how the framework works, the rules that always apply, and **which skill to
load for each task**. It contains no project-, brand-, or template-specific decisions —
those belong in code, in CMS content, or in a project's own notes, not here.

> **First action on any task:** load the [`faststore-storefront`](#8-skills--load-the-right-one-for-the-task) skill.
> It holds the authoritative coding rules and reference docs. This file orients you; the
> skill is the source of truth for _how_ to write FastStore code.

---

## 1. What this project is

A storefront built on the official VTEX FastStore framework (`@faststore/cli` +
`@faststore/core`). The framework owns the application shell, routing, data layer (BFF),
and a library of native sections; you customize it through a small set of well-defined
extension points. You do **not** build pages or routing from scratch.

Scaffolded from the official starter (`vtex-sites/starter.store`), a fresh project is
intentionally minimal — most of the app lives inside the framework.

---

## 2. The golden rules (always apply)

1. **Never edit `.faststore/`.** It is generated and overwritten on every `dev`/`build`.
   If it gets into a broken state, `rm -rf .faststore` and restart `yarn dev` — never
   hand-fix it.
2. **Use the framework, not Next.js directly.** Don't import `next/router`, or touch
   `history`/`location` to navigate. Use FastStore hooks and plain `<a href>` / native
   forms. The framework forbids direct Next.js API usage.
3. **Customize only through the supported extension points** (section 4). Don't work
   around the framework.
4. **`src/components/index.tsx` is default-export only.** Its object keys are the source
   of truth for CMS section keys and must match `"$componentKey"` in the matching
   `cms/faststore/components/cms_component__*.jsonc`. Never hand-edit the generated
   `cms/faststore/schema.json`.
5. **Verify files on disk before creating them.** Run `ls -la <dir>` before adding a
   component / SCSS / CMS file — the Read tool can return stale content for deleted files.
6. **Don't add dependencies** unless the task explicitly requires it.
7. **Don't read credential files** (`.env`, tokens). Scripts that need them read them
   themselves.
8. **Don't commit or push** unless asked; branch off the default branch first.
9. **Before pushing, run the real build: `yarn build`** (what VTEX WebOps runs in CI).
   Local `tsc` and the dev server can miss type errors that the production build rejects.
10. **NEVER delete files with `rm` (or `rm -rf`, `unlink`, `git clean`, `find -delete`, etc.).**
    The only exception is the documented `rm -rf .faststore` recovery path in rule #1, which
    targets a generated directory the framework regenerates. For anything else under `src/`,
    `public/`, `cms/`, `docs/`, `scripts/`, repo root — **do not delete**. If something looks
    obsolete, leave it and ask the user. Filesystem deletes on macOS are case-insensitive by
    default, so `rm todas-seguras.svg` will also remove `Todas-Seguras.svg` — a real
    file-loss incident this rule was added in response to. When a file needs to be replaced,
    overwrite it via `Write`/`Edit`; when one truly needs to be removed, ask the user to do
    it themselves (or via `git rm` in a commit they review).
11. **Before approving a plan that maps a Figma node, build a Figma → API inventory.**
    For every visible element in the target node, name the hook / API / data source
    that powers it. For any _interactive_ element (qty selectors, swatches, filters,
    add-to-cart actions), cite the specific public hook by name and confirm it's
    exported from `node_modules/@faststore/core/experimental/index.ts` or another
    public surface (`@faststore/sdk`, `@faststore/ui`). If no public hook exists, the
    plan must call that out as a _blocker decision_ with three options for the user:
    (a) fork the native component into `src/` per `docs/design-system/WORKFLOW.md`,
    (b) explicit scope cut signed off in writing, (c) pause until VTEX exposes the
    hook. **Silent degradation of interactive controls to static text is not
    acceptable** — it was the root cause of the minicart card divergence and the
    reason this rule exists.
12. **Side-by-side visual diff against the Figma reference is the done-gate.** For
    each delivered state, the response must include a localhost screenshot at the
    target viewport (1440×900 for desktop sections) and call out how it compares to
    the Figma node — not just confirm presence via `textContent`. If a screenshot
    can't be taken, stop and report the obstacle rather than declaring done.
13. **NEVER upload or push to the CMS without explicit user confirmation — NEVER.** This
    covers `vtex content upload-schema`, `vtex content generate-schema` followed by upload,
    and any content push (`cp-push-content.mjs`). Before ANY such command:
    (a) run `vtex whoami` and read `discovery.config.js` (`contentSource.project` /
    `api.storeId`) — if the logged-in account ≠ the store, **STOP and tell the user**; and
    (b) state exactly what will go where (account / `$id` / version) and **wait for an
    explicit "yes".** Never auto-confirm an upload prompt with `expect` / `echo "y"`.
    Generating/validating a schema file locally is fine; uploading or pushing it is NOT.
14. **Every section ships with its dataLayer analytics — always ask first.** When you
    build, override, or modify ANY section (shelf, banner, product list, cart, PDP,
    wishlist, or a new kind), **load the [`faststore-datalayer-analytics`](#8-skills--load-the-right-one-for-the-task)
    skill and ask the user which GA4 / dataLayer events the section should emit** before
    finishing it. Map the section to the event catalog (`view_item_list`, `view_promotion`
    / `select_promotion`, `view_cart`, `add_to_cart` / `remove_from_cart`,
    `add_to_wishlist`) and wire it with the shared helpers in `src/sdk/analytics/` — never a
    raw `sendAnalyticsEvent`. On a freshly reset storefront that directory does not exist
    yet; create the helpers from the skill's spec as the first measured section needs them.
    "No tracking" is a valid answer, but it must be the user's
    explicit decision, not a silent omission. For Figma-driven work, add an analytics line
    to the section's MAP per element.
15. **The catalog is READ-ONLY until the user says otherwise — this is per-store, and the
    default is always read-only.** Reading catalog data (GraphQL / BFF / public search) is
    always fine. **Writing never is, until the store's policy is explicitly confirmed** and
    recorded in that store's `docs/design-system/WORKFLOW.md`. A write means creating,
    editing or cloning products, SKUs, brands, categories, prices, inventory, or
    specifications — in VTEX Admin or via any Catalog / Pricing / Logistics REST API. Treat
    a `--dry-run` that authenticates against a live account as a write for this purpose.
    Many storefronts we build are a **new front end over a live production catalog** the
    store team still owns on another platform; there, the only layer we change is the
    storefront itself — CMS **content** + **schema**, sections, theme, and BFF GraphQL
    extensions. If a task seems to require a catalog change, **STOP and ask the user**
    before touching anything, then record the answer in the store's WORKFLOW.md so the next
    session inherits it.
16. **NEVER run `cp-push-content.mjs` without an explicit `--only <contentType>` (or `--entry <id>`)
    scope, and NEVER pass it a flag you have not confirmed exists in the script.** A scope-less
    invocation defaults to a **FULL push of every `cms/content/*.json` to CP `main`** in one shot —
    it silently mass-overwrites content types you never intended (regressing CP-Admin edits), and
    creates **duplicate** `landingPage`/`pdp`/`plp` entries (the tool can't dedup them). The script
    has **NO `--help`** and **ignores unknown flags**, so a stray/typo'd flag runs the full push
    anyway (real incident: a `--help` mass-overwrote a live `main` — duplicate landingPages +
    wiped globalSections regionalization; the user called it "fatal for our operation").
    Recognized flags:
    `--only --entry --branch --author --list --diff --pull --delete --dry-run --preview-links --marker`.
    **Always `--dry-run` or `--diff --only <ct>` FIRST** (both read-only) to preview, then push the
    single scoped content type. This is IN ADDITION to golden rule #13's confirmation gate — the gate
    is necessary but not sufficient; the command itself must be scoped. The script also now hard-refuses
    a scope-less/unknown-flag push (fail-closed); do not bypass that guard.

---

## 3. Project shape

| Concern                      | Location                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------- |
| Custom & overridden sections | `src/components/sections/<name>/`                                                 |
| Section registry             | `src/components/index.tsx` — **default export only**, key === CMS `$componentKey` |
| Theme tokens & styling       | `src/themes/custom-theme.scss` (CSS custom properties / SCSS)                     |
| Fonts                        | `src/fonts/`                                                                      |
| CMS component schemas        | `cms/faststore/components/cms_component__*.jsonc` (+ generated `schema.json`)     |
| BFF GraphQL extensions       | `src/graphql/{vtex,thirdParty}/`                                                  |
| Store configuration          | `discovery.config.js` (SEO, API/account, session, URLs, analytics)                |
| Generated app (never edit)   | `.faststore/`                                                                     |

The native FastStore routes — home (`/`), category/PLP (`/<slug>`), product/PDP
(`/<slug>/p`), search (`/s`), checkout, login, my-account — are **owned by the framework**.
You compose them with CMS sections; you don't create Next.js routes for them.

---

## 4. The four extension points

Everything you build falls into one of these. Load the `faststore-storefront` skill for the
detailed how-to of each.

1. **Override a native section** — `getOverriddenSection` from `@faststore/core`. Use to
   restyle or replace a built-in section (Navbar, ProductDetails, …) or one of its inner
   slots. Register the override in `src/components/index.tsx`.
2. **Create a new CMS-backed section** — component in `src/components/sections/<name>/`
   (+ `index.tsx`), register in `src/components/index.tsx`, add
   `cms/faststore/components/cms_component__<name>.jsonc` with a matching `$componentKey`,
   then run the schema + content flows (section 6).
3. **Extend the BFF** — add fields to VTEX types under `src/graphql/vtex/` or new
   queries/mutations under `src/graphql/thirdParty/`; consume with the framework's
   `useQuery`/`useLazyQuery`. **Restart the dev server after adding a new `gql()` op or
   changing the schema** (codegen regenerates types + persisted metadata).
4. **Theme & styling** — design tokens and SCSS in `src/themes/custom-theme.scss`. Scope
   custom SCSS in a wrapper class / SCSS module; never global SCSS; nest any
   `@faststore/ui` style imports inside a local class.

Sections receive **only CMS props** — no ad-hoc props. Non-editable structure lives in the
component.

---

## 5. VTEX SDK / framework hooks

Consume VTEX behavior through the framework's hooks (cart, session/auth, search, shipping,
price, product/page context) rather than calling VTEX APIs from the browser. The exact hook
names, entrypoints (`@faststore/core/experimental`, `@faststore/core`, `@faststore/sdk`),
and page-context patterns (PLP/PDP/Search) are documented in the `faststore-storefront`
skill and its reference files — load it when you need them. Read page/product/search data
via `usePage`/`useSearch`; build SKU-variation links from `slugsMap` and a plain `<a href>`.

---

## 6. CMS — two separate flows

**Schema** (field definitions the CMS editor shows): edit
`cms/faststore/components/*.jsonc` (keys in sync with `src/components/index.tsx`), then
`vtex content generate-schema -o cms/faststore/schema.json -b vtex.faststore4` and
`vtex content upload-schema`. Never hand-edit `schema.json`. Don't use legacy `cms-sync`.

**Content** (the props actually rendered): the storefront renders page content from the
**remote** Headless CMS, per `contentType` (`home`, `plp`, `pdp`, `search`, global
header/footer, etc.) — **not** from local files at runtime. Editing content locally changes
nothing on the running app until you **push it and restart the dev server** (content is read
at startup). Use the `faststore-cms-content-push-v4` skill (this store is v4 / Content
Platform) for both the content push and the schema generate → flatten → upload flow.

> The #1 local-verification gotcha: _component code_ changes hot-reload instantly, but
> _content_ changes (section order/props, new sections) are invisible until pushed + restarted.

### 6a. Why some sections show on localhost without a push, and others don't

This is the single most-misunderstood part of the flow. Read it before assuming a new
section will "just appear" locally.

There are **two kinds of sections**, loaded by two different paths:

| Kind               | Examples                                      | Where it comes from                                                                                                                                 | Shows on localhost without a CMS push?                                                                                                             |
| ------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Global section** | Navbar, Topbar, MegaMenu, CartSidebar, Footer | the remote `globalSections` / `globalHeaderSections` / `globalFooterSections` content types — rendered on **every** page in the header/footer zones | **Yes** — the slot entry already exists remotely; the registry name-swap (`Navbar: NavbarCustom`) only swaps the _component code_, which is local. |
| **Page section**   | Hero, ProductShelf, **Differentials**         | the remote **page** content (`home`, `plp`, …) `sections[]` array — rendered **in page-body order**                                                 | **No** — a brand-new page section has **no slot** in the remote page content, so it cannot render locally until that content is pushed.            |

**What this means in practice:**

- A new **global** section (or a reskin of an existing one) is visible on localhost the
  moment you register it in `src/components/index.tsx` — because its slot is already in the
  remote global content. No push needed to _preview_. (Pushing is only needed to make the
  _custom code_ live in production.)
- A new **page** section (like `Differentials` below the Hero) will **not** appear on
  localhost from a local `cms/content/home.json` edit alone — the dev server reads page
  content from the **remote CMS**, never from the local file at runtime. The local file is
  only the _source_ the push tool reads. **To see a new page section on localhost you must
  push it** (to add it to the remote page `sections[]`).
- Do **not** fake a page section into place by composing it into another section's registry
  slot (e.g. rendering `<Differentials/>` inside the `Hero` slot) as anything but a throwaway
  preview — it couples two sections that the CMS must treat as independent, editable,
  reorderable entries. Decouple them: one `$componentKey` per section, each its own
  `sections[]` entry, pushed properly.

How to confirm what the running page actually received (truth, not assumption) — inspect
`window.__NEXT_DATA__.props.pageProps`: `page.sections` = page sections, `globalSections.sections`
= global sections.

### 6b. Push order for a NEW section (schema must precede content)

> **Registering a component is TWO edits, not one.** A new section needs (a) its component
> definition `cms/faststore/components/cms_component__<name>.jsonc`, **AND** (b) its
> `$ref` added to every content-type that should allow it — the `sections.items.anyOf`
> allow-list in `cms/faststore/pages/cms_content_type__<page>.jsonc` (e.g. add
> `{ "$ref": "#/components/<Name>" }` to `…__home.jsonc`). **Skipping (b) is why a
> registered component never appears in the CP Admin's "add section" picker** — the
> component is valid and _content pushes render fine_, but the Admin only offers components
> listed in that page's allow-list. This is **branch-global** (schema registry is not
> branch-scoped), so fixing the allow-list + re-uploading makes it appear on **every** branch
> — you do NOT push code to `main` to get a new component into a branch's Admin. (Real
> incident: two sections were registered as components but missing from the `home` /
> `globalHeaderSections` allow-lists → absent from the picker.)

The CP validates pushed content against the **registered schema**. A new section's
`$componentKey` must be in the schema registry _before_ its content validates, so the order is:

1. **Schema — generate → FLATTEN → verify → upload (all four, in this order).** Missing the
   FLATTEN step is a recurring, costly bug — do not skip it, and re-run it after **every**
   regenerate (`generate-schema` re-wraps every component on every run). **All three schema
   scripts live in the `faststore-cms-content-push-v4` skill's `scripts/` — use them, not the
   raw interactive CLI** (`vtex content generate-schema`/`upload-schema` block on inquirer
   prompts that a piped `y` silently answers "No"; the bundled pexpect drivers handle them):
    1. **Generate** (local, safe) — `python3
.claude/skills/faststore-cms-content-push-v4/scripts/gen-schema.py`. Wraps
       `vtex content generate-schema --full -l <core base> -o cms/faststore/schema.json` — both
       flags baked in (`-l` core base, else native content-types/components are dropped; `--full`,
       else recent CLIs write a _delta_ to `.faststore/…` and leave the repo file untouched).
    2. **Flatten** (local, safe, **MANDATORY, idempotent**) — `node
.claude/skills/faststore-cms-content-push-v4/scripts/flatten-custom-components.mjs`.
       `generate-schema` emits components in the authoring **wrapper** shape (`{…, schema:{…} }`);
       the CMS Admin form renderer needs the **flattened** shape (`{ $extends, properties }`). The
       script hard-fails (exit 1) unless the schema is complete **and** every component is
       flattened, and prints **"SAFE TO UPLOAD"** when it is.
    3. **Upload** (live write) — `node …/flatten-custom-components.mjs && python3
.claude/skills/faststore-cms-content-push-v4/scripts/upload-schema.py` (chained so an
       un-flattened schema can never upload). The driver answers the store-ID with discovery
       `contentSource.project` (never the `faststore` default) and accepts the version bump.
       **Uploading needs the golden-rule #13 confirmation gate.**
    4. **Commit** the flattened `schema.json` (a pre-flatten commit regresses the repo).
       Remember schema is **branch-GLOBAL** (upload affects `main`'s Admin too) — only touch it when
       a field actually changed. A dropdown enum needs a **non-empty** sentinel value; a `""` option
       silently won't persist in the CP Admin (use `"none"`, check for real values in code).
2. **Content** — push `cms/content/*.json` via the same skill's
   `scripts/cp-push-content.mjs` (`--branch <name>` for a non-`main` branch). Same confirmation gate.

Skipping step 1's generate/upload makes step 2 fail with `VALIDATION_ERROR` (unknown component
key). **Skipping step 1's FLATTEN uploads fine but leaves the CMS Admin with NO editable prop
fields for every content type** (symptom: "content not showing props to edit" / blank section
forms) — recover by re-flattening and uploading a new schema version. (Incidents 2026-06-19,
2026-06-30.)

### 6c. Developing on a branch (homolog / feature) — code + CP

Working on a **non-`main` CP branch** behaves differently — load the
[`faststore-branch-development`](#8-skills--load-the-right-one-for-the-task) skill (it owns
the full flow). The rules that always apply:

- **CP branch content does NOT preview on localhost.** The dev server renders remote CP
  **`main`** content; a branch's content is visible only on the **production preview URL**
  (`https://{account}.vtex.app/api/preview?contentType=…&documentId={entryId}&versionId={branchId}&locale=…`
  — `versionId` is the **branch id**, not a per-entry version). **Verify branches on that
  production preview link, driven by Playwright** — never declare a branch change "verified"
  from localhost.
- **Preview = production (`main`) BUILD + branch CONTENT — it does NOT run the branch's code.**
  New branch **components/SCSS** won't render there until the branch is **deployed via WebOps**
  and viewed on its own deploy URL. If pushed content "doesn't show," check `window.__NEXT_DATA__`
  — if the content is present but nothing renders, the **rendering code isn't live**, not a
  content bug. (Normal `main` _code_ changes still hot-reload on localhost; only _content_ is
  branch-gated.)
- **The definitive branch test = WebOps PR preview + `/api/preview` querystring.** Open a PR for
  the git branch → WebOps posts a preview URL (`https://sfj-<hash>--{account}.preview.vtex.app`)
  which runs the **branch code but published `main` content**; append
  `/api/preview?contentType=…&documentId={entryId}&versionId={branchId}&locale=…` to that domain
  to get **branch code + branch content** — the full homolog experience. (Verified 2026-07-13.)
- **Data Plane vs Control Plane (why plain URLs never show branch content).** A normal page load on
  ANY deployment (prod + PR previews) reads the **Data Plane** = **published** content, with no
  branch param. CP **branch** content lives in the **Control Plane** and is read **only** via the
  `/api/preview?…versionId={branchId}` querystring. **No env/config binds a deployment to a
  non-`main` branch** (confirmed in `@faststore/core` + `@vtex/client-cp`). So CP branch commits
  show up on a plain URL **only after the branch is MERGED/published in the CP Admin** (which also
  makes it live on production). For staging review without publishing, the preview querystring is
  the only mechanism — generate links with `cp-push-content.mjs --preview-host <sfj-hash-domain>
--preview-links`.
- **Resolve the branch NAME → id first.** `main`'s id is the string `"main"`, but a custom
  branch (e.g. `homolog`) has a UUID id; commits/entries/deletes key off that UUID. Use
  `cp-push-content.mjs --branch <name>` (it resolves via `GET …/branches` and memoizes the id).
- **GET the entries already on the branch before editing** (`--list`) so you UPDATE them and
  never create duplicates.
- **Branches are created in the CP Admin → Branches page, never from the repo.** If a name
  doesn't resolve, the tooling STOPS — relay that and pause.
- **Schema is branch-global** (a homolog branch reuses `main`'s registered schema); only touch
  the schema if a field actually changed, and note the change hits `main`'s Admin too.
- **Persist config in `.env`:** `VTEX_CP_BRANCH` (branch name), `VTEX_ACCOUNT`, `CP_AUTHOR`.
  The CP name is already `contentSource.project` in `discovery.config.js`; don't add a `branch`
  field there (the framework serves `main`).
- **Golden rule #13's confirmation gate still applies** to every branch commit/upload.

---

## 7. Verifying changes

- Run the dev server and check the change in the browser (desktop and mobile widths).
- Rebuild/restart when needed: restart after adding icons (the dev server copies `public/`
  at startup) or after adding a new `gql()` op / GraphQL schema change.
- `npx tsc --noEmit -p tsconfig.json` for a quick type check (ignore errors originating
  inside `node_modules/@faststore/core` — that's SDK source noise).
- **Finish with `yarn build`** for CI parity before pushing.

---

## 8. Skills — load the right one for the task

Skills carry the authoritative, detailed procedures. Load them on demand; don't reproduce
their content here.

### Design → code (Figma)

- **`faststore-figma-section`** — **always load this skill first** when a task maps
  a Figma node to FastStore code. It owns the 8-phase pipeline (MAP → SPEC → TOKENS
  → BUILD → CMS → VERIFY → PUSH → RETRO), the mandatory Figma → API inventory, the
  side-by-side visual-diff gate, the public-hook ledger, and the framework foot-gun
  cheat sheet. Framework-level — same content applies across any VTEX FastStore v4
  storefront. The per-store layer (Figma file id, session log, store-specific
  gotchas) lives in [`docs/design-system/WORKFLOW.md`](docs/design-system/WORKFLOW.md).
- **`impeccable`** — **invoke alongside `faststore-figma-section`** at the start of
  every Figma-driven section session. It anchors craft expectations (visual hierarchy,
  typography, spacing, motion, a11y) and ships sub-commands that map to our phases:
  `craft` for new sections, `audit` for reviewing an existing implementation against
  Figma (catches divergence early), `polish` for end-of-session pixel work, `harden`
  for a11y + edge cases. Run `node .claude/skills/impeccable/scripts/context.mjs`
  once per session to bootstrap.
- **`figma:figma-code-connect`** — **always load this before implementing ANY component from
  a Figma URL.** It's the canonical way to pull a component's authoritative property
  definitions (TEXT / BOOLEAN / VARIANT / INSTANCE_SWAP / SLOT) via the Figma MCP tools
  (`get_code_connect_suggestions` + `get_context_for_code_connect`) — every variant value,
  every prop name, exactly as the design owner published them. Use it instead of eyeballing
  screenshots or guessing prop shapes. Mandatory whenever:
    - The user sends a `figma.com` URL or names a Figma node.
    - You are about to write a `.tsx` for a section/component that maps to a Figma component.
    - You're picking which existing FastStore section to override — load the skill first to
      confirm the Figma component's props before mapping them to the override's CMS props.

    After the skill returns the properties, map them to either (a) CMS props for a custom
    section (the JSONC schema in `cms/faststore/components/`) or (b) the override's API.
    Spawn `figma-code-connect` agents only when running multiple components in parallel —
    otherwise call the MCP tools inline so the props feed straight into the build.

    Subagents that build components from Figma (and any future agents authored under
    `.claude/agents/`) MUST follow the same rule: load `figma:figma-code-connect` first.

### Storefront (this repo)

- **`faststore-new-store`** — **bootstrap a brand-new FastStore repo** (wire `discovery.config.js`
  identity + `.env` auth, write a thin store-specific `CLAUDE.md` from scratch, agree the
  catalog-write policy, run the first schema + content flow). Load ONCE at the start of a fresh
  store; not needed for day-to-day work on an already-configured store.
- **`faststore-storefront`** — **start here for any storefront task.** Core coding rules,
  section overrides, custom sections, BFF extension, styling, and the development workflow.
- **`faststore-performance`** — **load for any Core Web Vitals work** (LCP, CLS, TBT, FCP, Speed
  Index), a slow or jumpy page, bundle/CSS weight, render-blocking resources, third-party/GTM cost,
  or hydration-time reflow. Owns the measurement discipline (PageSpeed varies 37–54 on the _same_
  build — always report a median of 3+ samples; a local trace proves a _mechanism_, never a metric),
  the catalogue of root causes already proven in this stack with their numbers, and the recipes for
  attributing CLS to actual DOM nodes. **Read its `references/REJECTED-OPTIMIZATIONS.md` before
  proposing any fix** — several obvious wins (lazy Algolia SDK, deferred drawer portals, Header
  Suspense) were built, measured and reverted as regressions.
- **`faststore-datalayer-analytics`** — **load whenever you build/override/modify a section.**
  GA4 / dataLayer conventions and the shared helpers in `src/sdk/analytics/` (created on
  demand — the directory is absent on a fresh storefront)
  (`view_item_list`, `view_promotion`/`select_promotion`, `view_cart`, `add_to_cart`/
  `remove_from_cart`, `add_to_wishlist`). Enforces golden rule #14 — ask the user which
  events a section should emit and wire them via the helpers, never a raw `sendAnalyticsEvent`.
- **`faststore-cms-content-push-v4`** — the CMS skill for this store (v4 / Content Platform).
  It owns **both** CP flows and their scripts (in the skill's `scripts/`): **content** —
  `cp-push-content.mjs` (publish `cms/content/*.json`; `--branch`, `--list`, `--diff`, `--pull`,
  `--delete`, `--entry`); and **schema** — the branch-global `gen-schema.py` → `flatten-custom-components.mjs`
  → `upload-schema.py` drivers (register/refresh the editable field definitions the CP Admin shows).
  **Load it whenever content needs to go live OR you add/rename/retype a section's CMS props or
  register a new section** — not only for content pushes. Every real push/upload is behind the
  golden-rule #13 gate. (The legacy `faststore-cms-content-push` is **v3 / Headless-CMS only** — do
  not use it on this v4 store.)
- **`faststore-branch-development`** — develop on a **non-`main` CP branch** (homolog / feature):
  git code branch + CP content branch, resolving the branch name→UUID, GET-first (no duplicate
  entries), branch-scoped content push, and **production-preview verification via Playwright**
  (branch content can't preview on localhost — see §6c). **Load this ONLY when the user asks to
  develop / edit content / push / verify on a new or homolog branch** — not for normal `main` work.
- **`faststore-catalog-product`** — create/import/clone products, SKUs, prices, inventory,
  and specifications in the VTEX Catalog via authenticated REST APIs. **Writes to a live
  catalog — always confirm with the user and prefer `--dry-run` first.** Gated by golden
  rule #15: usable only once the store's catalog-write policy is confirmed and recorded in
  `docs/design-system/WORKFLOW.md`. _(Not currently installed in this repo — install it only
  for a store whose policy allows catalog writes.)_
- **`faststore-rates-review-from-io`** — add product ratings & reviews to FastStore via the
  legacy `vtex.reviews-and-ratings` IO app (FastStore has no native reviews wiring). Install
  prerequisite + REST API reference, then the BFF + UI code. Covers shelf-card ratings and
  the PDP reviews list / submit form. Use for any reviews/ratings/star/"avaliações" task.
- **`ecommerce-to-faststore`** — migrating/replicating an existing storefront into FastStore.
  _(Placeholder dir in this repo — no SKILL.md yet.)_

### Headless commerce building blocks

- **`headless-bff-architecture`** — BFF/middleware, public vs private APIs, never exposing
  app keys in the browser.
- **`headless-intelligent-search`** — search, facets, autocomplete via VTEX Intelligent Search.
- **`headless-checkout-proxy`** — cart / OrderForm / checkout proxied through a BFF.
- **`headless-caching-strategy`** — what may be cached vs never, TTLs, invalidation.

### Architecture & strategy

- **`architecture-well-architected-commerce`** — cross-cutting solution design and reviews.
- **`masterdata-storage-strategy`** / **`vtex-io-masterdata-strategy`** — decide _whether_
  Master Data is the right store before creating an entity.

---

## 9. Reference docs (load on demand)

Two layers — framework-level (skill) and store-specific (project docs). Load by
path; don't reproduce their content here.

### Framework-level — `faststore-figma-section` skill

Reusable across any VTEX FastStore v4 storefront. Load by invoking the skill, OR
read the files directly:

- **[`.claude/skills/faststore-figma-section/SKILL.md`](.claude/skills/faststore-figma-section/SKILL.md)**
  — the 8-phase Figma → FastStore pipeline (MAP → SPEC → TOKENS → BUILD → CMS →
  VERIFY → PUSH → RETRO).
- **`.claude/skills/faststore-figma-section/references/SECTION-MAP-TEMPLATE.md`**
  — copy to `docs/design-system/<section>/<SECTION>-MAP.md` at Phase 2 (SPEC). Contains
  the mandatory **Figma → API inventory** table (golden rule #11).
- **`.claude/skills/faststore-figma-section/references/SECTION-CSS-PATTERNS.md`**
  — proven copy-paste SCSS/TSX recipes (1320 container, equal-height cards, per-view
  carousel, IS-backed shelf via `useProductsQuery`, media-gallery widget, inline-SVG
  icons, raw-analytics fallback). Load in Phase 4 (BUILD).
- **`.claude/skills/faststore-figma-section/references/HOOKS-LEDGER.md`** — catalogue
  of every public hook the framework exposes today, with notes on which Figma
  elements each powers and which require a fork. **Cite this in every plan that
  names a hook.** Refresh on every `@faststore/core` upgrade.
- **`.claude/skills/faststore-figma-section/references/FRAMEWORK-CONSTRAINTS.md`**
  — cheat sheet of framework foot-guns (public/ allowlist, exports field blocking
  subpaths, IDB keys, CLI customization paths, restart triggers). Load before any
  task that touches the framework boundary.
- **`.claude/skills/faststore-figma-section/references/METHODOLOGIES.md`** — the 10
  working habits that prevent recurring failure modes.

### Store-specific — this project's `docs/design-system/`

This is the **only** place store identity belongs — brand names, Figma file keys, catalog
policy, and per-store gotchas live here, never in this file and never in the skills.

- **[`docs/design-system/WORKFLOW.md`](docs/design-system/WORKFLOW.md)** — the store's Figma
  file key, account / CP project / CP branch, its **catalog-write policy** (golden rule #15),
  store-specific gotchas, and the running section log. **Read it at the start of any
  Figma-driven session; keep it current at the end of one.**
- **`docs/design-system/<section>/<SECTION>-MAP.md`** — one filled MAP per section built
  from Figma, each holding the node ids, the Figma → API inventory, the tokens used, and a
  retrospective. Copy the skill's `SECTION-MAP-TEMPLATE.md` at Phase 2 (SPEC), and reference
  the most recent MAP as the model for the next one.

> On a freshly reset storefront there are no MAPs yet — `WORKFLOW.md` starts as a template
> with the store's identity blank. Fill it in before the first section.

## 10. Safety

- TypeScript + React 18; follow framework architecture, never work around it.
- Don't invent APIs, libraries, or behavior — if something is ambiguous, ask.
- Don't commit/push without being asked; branch first.
- Don't read or edit `.faststore/`; don't read credential files.
