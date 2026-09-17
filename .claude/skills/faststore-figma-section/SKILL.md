---
name: faststore-figma-section
description: Use when starting any VTEX FastStore v4 storefront task that maps a Figma node or section to code — load this skill BEFORE Phase 1 of the work. Covers the 8-phase Figma → FastStore pipeline (MAP → SPEC → TOKENS → BUILD → CMS → VERIFY → PUSH → RETRO), the mandatory Figma → API inventory, the side-by-side visual diff gate, public-hook discovery, and the framework foot-guns learned across sessions. Applies to ANY VTEX FastStore v4 project (the framework is the same; only the brand layer changes). Triggers on phrases like "build the navbar from this Figma node", "implement the PDP / PLP / header / footer / cart from Figma", "match this design", "section-from-Figma".
---

# FastStore Figma → Section pipeline

A reusable 8-phase workflow for translating a Figma node into a verified, CMS-driven
FastStore section. Framework-level — applies to every VTEX FastStore v4 storefront.
Per-project specifics (brand tokens, Figma file ids, session logs) live in the
project's `docs/design-system/` folder.

```
MAP → SPEC → TOKENS → BUILD → CMS → VERIFY → PUSH → RETRO
```

## When to load this skill

- A user shares a `figma.com/design/...` URL or names a Figma node.
- A user asks to build / re-skin / replace a section of a FastStore storefront.
- A user asks "what hooks are available for X" — point at
  [references/HOOKS-LEDGER.md](references/HOOKS-LEDGER.md).
- A new visible behavior conflicts with what's possible via public APIs — point at
  the same ledger before suggesting workarounds.

Always load this skill alongside `figma:figma-code-connect` (the canonical Figma MCP
prop-extraction skill) — they are complementary, not substitutes.

## The pipeline (one phase per heading)

### Phase 1 — MAP (Figma MCP, main loop)

Auth lives in the main session; run extraction inline, not in subagents.

- `get_metadata` on the section frame → structure + node-id table.
- `get_screenshot` on every state/variant → download to `docs/design-system/<section>/refs/`.
- `get_design_context` on key frames → exact layout, tokens, asset URLs.
- `get_variable_defs` → design tokens used by this section.
- `download_assets` → SVG/raster assets referenced in the design context.

Output: a clear understanding of every visible element and every state.

### Phase 2 — SPEC

- Copy [references/SECTION-MAP-TEMPLATE.md](references/SECTION-MAP-TEMPLATE.md) to
  `docs/design-system/<section>/<SECTION>-MAP.md` and fill each section.
- **MANDATORY: the Figma → API inventory table.** For every visible element from
  Phase 1, add a row with `Element | Source node | Data/API | Interactive? | Hook |
Status`. `Status ∈ {public-hook, fork-required, scope-cut, blocked}`.
  Cross-check every hook against
  [references/HOOKS-LEDGER.md](references/HOOKS-LEDGER.md).
- **Any `fork-required` or `blocked` row triggers an `AskUserQuestion`** before
  Build starts — three options: (a) fork the native component, (b) explicit scope
  cut, (c) pause until VTEX exposes the hook. Silent degradation is not on the menu.

### Phase 3 — TOKENS

- Merge new tokens into the project's `docs/design-system/tokens.md` and
  `src/themes/custom-theme.scss`. Tokens are blocking — components depend on them.
- Reuse existing tokens whenever possible; only add tokens for genuinely new colors,
  fonts, sizes, or motion.

### Phase 4 — BUILD

- Independent components can be built in parallel via subagent fanout (Workflow tool).
- Dependent components (mega-menu under a navbar shell) build sequentially.
- Conventions:
    - Custom sections live in `src/components/sections/<Name>/`.
    - Native section overrides use `getOverriddenSection` from `@faststore/core`, OR
      the section-registry name-swap pattern (`src/components/index.tsx` mapping
      `Navbar: NavbarCustom`) when the native section is not on the overridable list.
    - SCSS modules scoped under `@layer components`. No global SCSS. No Tailwind.
    - `@faststore/ui` primitives only where built-in behavior is needed; otherwise
      native HTML.
    - Asset files dropped at `public/` root (subdirs are not served) — SVG only
      (other formats are dropped — see
      [references/FRAMEWORK-CONSTRAINTS.md](references/FRAMEWORK-CONSTRAINTS.md)).
    - Restart `yarn dev` after adding any `public/` asset / font / sprite symbol /
      `gql()` op / schema change.
- Reach for [references/SECTION-CSS-PATTERNS.md](references/SECTION-CSS-PATTERNS.md) here:
  1320 container, equal-height cards, per-view carousel, IS-backed shelf, media widget,
  inline-SVG icons, raw analytics — all copy-paste and already proven.

#### Parallel fan-out recipe (independent sections)

When a session builds several **independent** sections (e.g. 8 home sections in one
pass), pipeline the BUILD phase with the `Workflow` tool. The proven shape:

1. **Extract every node's design context INLINE first.** Figma MCP tools are **not**
   callable from subagents (auth lives in the main loop — see
   [references/FRAMEWORK-CONSTRAINTS.md](references/FRAMEWORK-CONSTRAINTS.md)). In the main
   session, run Phase 1 (MAP) for each node and write **one compact spec per section**
   (a short markdown: node id, layout, tokens, copy, CMS prop list, analytics line).
   Subagents Read that spec — never Figma.
2. **`parallel()` a build agent per section.** Each agent Reads (a) its spec and (b) one
   existing section as a template, and writes **ONLY its own files**:
   `src/components/sections/<Name>/*` (component, `styles.module.scss`, `index.ts`, any
   `icons.tsx`) **and** `cms/faststore/components/cms_component__<kebab>.jsonc`. It returns
   a StructuredOutput `contentStub` (the section's default content entry) — it does **not**
   touch any shared file.
3. **Shared-file rule — main loop only, never a subagent.** The registry
   `src/components/index.tsx`, each content-type allow-list
   `cms/faststore/pages/cms_content_type__*.jsonc`, and `cms/content/home.json` are shared;
   parallel writes to them race and clobber. The main loop integrates them **after** the
   fan-out, from the returned stubs (register each key, add each `$ref` to the allow-lists,
   append each `contentStub` to `home.json`).
4. **One consolidated `yarn build`**, then a throwaway "all sections" preview to
   verify (Phase 6), then the gated schema + content push (Phase 5 / Phase 7).

Dependent components (a mega-menu inside a navbar shell) build **sequentially** in the main
loop instead — they share structure and can't be cleanly partitioned.

### Phase 5 — CMS

- **A new section is TWO schema edits.** (1) the component definition
  `cms/faststore/components/cms_component__<name>.jsonc`, AND (2) add its `$ref` to the
  `sections.items.anyOf` allow-list of every content-type that should offer it, in
  `cms/faststore/pages/cms_content_type__<page>.jsonc` (e.g. add
  `{ "$ref": "#/components/<Key>" }` to `…__home.jsonc`). **Skip (2) and the component is
  registered + renders pushed content, but never appears in the CP Admin's "add section"
  picker.** The registry is branch-global, so this fix surfaces the component on every branch
  — no `main` code push needed.
- Schema (field definitions): edit `cms/faststore/components/cms_component__*.jsonc` (+ the
  content-type allow-lists above) →
  **generate → FLATTEN → upload** (v4 / Content Platform): `vtex content generate-schema
--full -l node_modules/@faststore/core/cms/faststore/schema.json -o cms/faststore/schema.json`
  (**`--full` is mandatory** on CLIs >= 4.3.x — without it you get a delta schema written to
  `.faststore/…` that drops every custom component and never updates the repo file)
  → `node .claude/skills/faststore-cms-content-push-v4/scripts/flatten-custom-components.mjs`
  (**MANDATORY, every regenerate** — must print "SAFE TO UPLOAD") → `vtex content upload-schema`.
  **Never upload an un-flattened schema:** it registers fine but the CMS Admin then shows NO
  editable prop fields for any content type ("content not showing props to edit"). Chain
  `flatten && upload` so it can't be skipped. **Upload only after explicit user confirmation +
  `vtex whoami` check.** (See the v4 push skill's schema-registration section.)
- Content (rendered props): edit `cms/content/*.json` → push via the project's
  content-push script. Same confirmation gate.

### Phase 6 — VERIFY

- Restart `yarn dev` if anything in `public/`, fonts, theme SCSS, or `gql()`
  changed. `rm -rf .faststore .next` only when `.faststore/` is in a broken state —
  never against `src/`, `public/`, `cms/`.
- **MANDATORY: side-by-side visual diff as the done-gate.** For each delivered
  state, the response that declares it complete must include a localhost
  screenshot at the target viewport AND a brief side-by-side comparison call-out
  against the Figma node (which node id, which dimensions, which colors
  match/miss). `textContent` checks confirm presence, not fidelity — never
  sufficient on their own.

### Phase 7 — PUSH

- `yarn build` (CI parity) before pushing. Commit/push only when the user asks;
  branch first.

### Phase 8 — RETRO

- Append a 3-section retrospective at the end of the session's `*-MAP.md`:
    - **What worked** — concrete wins (techniques, asset patterns, hook discoveries).
    - **What didn't work** — failures with root causes, each mapped to the artifact
      that should change to prevent recurrence.
    - **Memory write-throughs** — any framework constraint or architectural pattern
      discovered live that future sessions need. Also save these to user `MEMORY.md`.
- Keeps the lessons local to the section that taught them, so the next session
  inherits them without re-discovery.

## Methodologies (the working habits that make this pipeline reliable)

See [references/METHODOLOGIES.md](references/METHODOLOGIES.md) for the 10 habits.
Each habit maps to a concrete failure observed in production sessions; each is
cheap to perform and prevents a specific class of bug.

## Reference docs (load on demand)

- [references/SECTION-MAP-TEMPLATE.md](references/SECTION-MAP-TEMPLATE.md) — the
  skeleton every section's `*-MAP.md` is copied from. Includes the Figma → API
  inventory table.
- [references/SECTION-CSS-PATTERNS.md](references/SECTION-CSS-PATTERNS.md) — proven,
  copy-paste SCSS/TSX recipes: the 1320 centered container, equal-height cards (flex
  stretch + grid-stacking), the per-view carousel, IS-backed custom shelves via
  `useProductsQuery`, the media-gallery upload widget, inline-SVG icon modules, and the
  raw-analytics fallback. Load in Phase 4 (BUILD).
- [references/HOOKS-LEDGER.md](references/HOOKS-LEDGER.md) — catalogue of every
  publicly reachable hook in `@faststore/core/experimental`, `@faststore/sdk`,
  `@faststore/ui`, with notes on which Figma elements each one powers and which
  require a fork. Refresh on every framework upgrade.
- [references/FRAMEWORK-CONSTRAINTS.md](references/FRAMEWORK-CONSTRAINTS.md) —
  cheat sheet of FastStore foot-guns (public/ allowlist, exports field blocking
  subpaths, IDB persistence keys, CLI customization paths, what triggers a
  required restart).
- [references/METHODOLOGIES.md](references/METHODOLOGIES.md) — 10 working habits
  to adopt across every session.

## Hook discovery — the 30-second check

Before any plan that names a hook, run:

```bash
grep -E "^export" node_modules/@faststore/core/src/experimental/index.ts
grep -E "^export" node_modules/@faststore/sdk/dist/index.d.ts
cat   node_modules/@faststore/components/dist/hooks/UIProvider.d.ts
```

If a hook the plan needs is absent, the plan stops and surfaces the blocker
decision (fork / scope-cut / pause) via `AskUserQuestion`. Update
[references/HOOKS-LEDGER.md](references/HOOKS-LEDGER.md) with the finding.
