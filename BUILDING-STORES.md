# Build VTEX FastStore v4 storefronts from Figma — Prompting Guide

This repository is set up as a **store-agnostic agent** for building **VTEX FastStore
v4** storefronts from **Figma** designs. The framework, the coding rules, and the
Figma→code pipeline live in reusable **skills**; nothing here is tied to a particular
brand. Point it at any Figma file and any VTEX account and it builds sections the same
way.

> **You drive it by prompting one section at a time, each anchored to a Figma node.**
> This guide shows how to prompt so the agent loads the right skills and follows the
> proven build → verify → push loop.

---

## 1. What the agent does (mental model)

FastStore v4 owns the app shell, routing, data layer (BFF) and a library of native
sections. You customize through a few **extension points** — you never build pages or
routing from scratch:

| Extension point             | What it's for                                                                                                                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Custom CMS section**      | A new block on a page (hero, shelf, banner, kit, instafeed…). Lives in `src/components/sections/<Name>/`, registered in `src/components/index.tsx`, with a `cms/faststore/components/cms_component__<name>.jsonc` schema. |
| **Native section override** | Restyle/replace a built-in section (Navbar, Footer, ProductDetails…) via `getOverriddenSection`, or the registry name-swap (`Footer: FooterCustom`).                                                                      |
| **BFF extension**           | New GraphQL fields/queries under `src/graphql/`, consumed with `useQuery_unstable`.                                                                                                                                       |
| **Theme & styling**         | Design tokens + SCSS modules in `src/themes/custom-theme.scss` and per-section `*.module.scss`.                                                                                                                           |

### Two kinds of section — this changes how you preview

- **Page sections** (hero, shelves, banners, etc.) come from a page's remote content
  (`home`, `plp`, …). A brand-new page section **does not render on localhost** from a
  local `cms/content/*.json` edit alone — it needs a CMS push, OR a throwaway preview
  (the agent swaps it into an existing slot temporarily, screenshots, then reverts).
- **Global sections** (Navbar, Topbar, Footer, CartSidebar) render on **every** page and
  show on localhost the moment they're registered — no push needed to preview.

The agent handles this distinction for you; knowing it explains why some sections appear
instantly and others need the push.

---

## 2. Prerequisites (once per machine / store)

1. **Figma MCP** connected and authenticated (a Dev seat — read access to the design
   file). The agent reads nodes directly from Figma; you just paste node URLs.
2. **VTEX CLI** installed and logged into the **target account** (`vtex whoami`). The
   account must match `discovery.config.js` (`contentSource.project` / `api.storeId`)
   before any schema upload or content push.
3. **Dev server** runnable (`yarn dev`) so the agent can verify on `localhost:3000`.
4. `discovery.config.js` pointed at the store (account, SEO, session, URLs). This is the
   only place store identity lives in code.

The agent never reads credential files; scripts that need tokens read them themselves.

---

## 3. The skills (loaded automatically from your prompt)

You don't load skills manually — phrasing your prompt around Figma + a section triggers
them. For reference, these are the ones that matter for design→code work:

| Skill                               | When it fires                                                                                                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`faststore-figma-section`**       | Any task that maps a Figma node to a section. Owns the 8-phase pipeline (MAP → SPEC → TOKENS → BUILD → CMS → VERIFY → PUSH → RETRO), the Figma→API inventory, and the public-hook checks.    |
| **`figma:figma-code-connect`**      | Before implementing any component from a Figma URL — pulls authoritative prop definitions.                                                                                                   |
| **`faststore-storefront`**          | Core coding rules, overrides, custom sections, styling, BFF. The source of truth for _how_ to write FastStore code.                                                                          |
| **`impeccable`**                    | Craft pass (hierarchy, typography, spacing, a11y) alongside the Figma pipeline.                                                                                                              |
| **`faststore-cms-content-push-v4`** | Publish section content to the new CMS (Content Platform) when `discovery.config.js` has `contentSource: { type: 'cp' }`. (`faststore-cms-content-push` is the v3 / legacy-CMS counterpart.) |
| **`faststore-branch-development`**  | Develop on a non-`main` CP branch (homolog / feature): branch-scoped content push and production-preview verification.                                                                       |
| **`faststore-datalayer-analytics`** | Decide and wire a section's GA4 / dataLayer events — load it whenever you build or override a section.                                                                                       |

---

## 4. How to prompt — the core pattern

Give the agent **three things** per section:

1. **A Figma node URL** — the deep link to the exact node
   (`figma.com/design/<fileKey>/...?node-id=<node>`). Always node-specific.
2. **What the section is / does** — one line of intent, especially any **behavior**
   (autoplay, countdown, tabs that swap collections, add-to-cart, looping carousel…).
3. **Any constraints or reuse hints** — "reuse the existing card", "this is global",
   "products come from a collection/category/term", "wait for my validation before
   reverting".

### Minimal prompt (static section)

```
Next section: a <what it is>.
<Figma node URL>
```

### Prompt with behavior (interactive section)

```
Next section — <name>. It works like this:
- <behavior 1, e.g. "tabs that switch the rendered collection on click">
- <behavior 2, e.g. "products configurable by category, collection or search term">
<Figma node URL>
```

### Prompt that reuses existing work

```
This section is a <type> like we already have — reuse our components, don't
write new code unless necessary, find the best way.
<Figma node URL>
```

### Content-only change (no code)

```
Another instance of an existing section — only add it to the home content, nothing
to build.
<Figma node URL>
```

> Phrase behavior in terms of **outcomes**, not implementation. "When the timer ends the
> card switches and the background changes" is better than "use setInterval". The agent
> maps outcomes to the correct public hooks (and tells you when one doesn't exist).

---

## 5. What the agent does each section (the loop)

For every section it runs the same pipeline:

1. **MAP** — reads the Figma node (structure, variants, tokens, assets, screenshot).
2. **SPEC / inventory** — for every visible element, names the data source / hook. Any
   **interactive element with no public hook** (favorites, ratings, SKU swatches) is a
   **blocker decision** raised via a question — never silently degraded.
3. **TOKENS** — adds only genuinely-new colors/fonts/sizes to the theme.
4. **BUILD** — component + scoped SCSS module + registry entry + JSONC schema. Reuses
   existing components/props before writing new code.
5. **CMS** — adds the section to local content (`cms/content/*.json`); schema regenerated
   from the JSONC.
6. **VERIFY** — renders on localhost and ships a **screenshot at the target viewport**
   with a side-by-side call-out vs the Figma node. (For page sections it uses the
   throwaway-swap technique, then reverts.)
7. **PUSH** — only when you approve (see §6).
8. **RETRO** — records reusable lessons.

You'll be asked a focused question whenever a real decision exists (data source, a
hook-less control, a fork-vs-scope-cut). Answer once; it proceeds.

---

## 6. The CMS push (the gate)

Code changes hot-reload; **content changes don't appear until pushed and the dev server
is restarted**. The agent never pushes or uploads to the CMS without an explicit "yes",
and always checks `vtex whoami` matches `discovery.config.js` first. Push order for a new
section is **schema before content**:

1. **Schema** — regenerate `cms/faststore/schema.json` from the JSONC, then
   `vtex content upload-schema` (the new `$componentKey` must register before content
   validates).
2. **Content** — push `cms/content/*.json` via the v4 (or v3) content-push skill.

Accumulate several sections, then push them together when you're ready — the agent keeps
a running list of what's pending.

---

## 7. Verification you can trust

- Every "done" includes a **localhost screenshot** at the design viewport and a comparison
  to the Figma node — not just a "the element exists" check.
- Interactive flows are exercised through the **real entry point** (the actual buy button,
  the actual tab click), not faked.
- The agent restarts `yarn dev` after changes that need it (new `gql()` op, new asset,
  font, theme/schema change).

---

## 8. Keeping it store-agnostic

- **Store identity lives only in `discovery.config.js`** and in the store's own
  `docs/design-system/` notes — never in the skills or in `CLAUDE.md`.
- **Don't bake brand names, copy, image URLs, collection IDs, or CNPJ/legal text into
  components.** They are **CMS-driven props** with neutral defaults; the design's real
  values go into `cms/content/*.json`.
- Payment flags, security seals, logos, and brand logos are **CMS image lists** — supply
  hosted SVGs (note: `/public` serves SVG only; raster files are dropped, so use SVG in
  `public/` or external URLs).
- To build a different store: point `discovery.config.js` at the new account, start from
  a fresh `cms/content/`, and prompt section-by-section against the new Figma file. The
  same skills and the same loop apply unchanged.

---

## 9. Quick reference — good vs weak prompts

| ✅ Good                                                                                             | ⚠️ Weak                                |
| --------------------------------------------------------------------------------------------------- | -------------------------------------- |
| "Shelf with tabs that swap the collection on click; products by category/collection/term. `<node>`" | "Build a shelf" (no node, no behavior) |
| "Footer (global). Newsletter must save the opt-in to Master Data. `<node>`"                         | "Make the footer nice"                 |
| "Reuse our banner component; two banners side by side. `<node>`"                                    | "Add some banners"                     |
| "Only add another instance to the home content. `<node>`"                                           | "Do the next part"                     |
| "Wait for my localhost validation before reverting the preview."                                    | (no validation checkpoint)             |

---

**In one line:** paste a Figma node, describe the behavior, name any reuse — the agent
maps it to FastStore's extension points, builds it store-agnostically, verifies it on
localhost, and pushes only when you say so.
