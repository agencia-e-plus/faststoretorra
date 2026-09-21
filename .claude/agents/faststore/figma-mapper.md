---
name: figma-mapper
description: Specialized subagent for Phase 1 (MAP) + Phase 2 (SPEC) of the `faststore-figma-section` pipeline. Given a Figma file id + one or more node ids, returns a structured Figma → API inventory the main loop can paste into a `*-MAP.md`. Use to fan out across multiple sub-components of a multi-component session in parallel (e.g. PDP gallery / info / buybox / description / related).
status: spec — not yet registered as a runnable agent type
tools:
    [
        Figma MCP (get_metadata,
        get_design_context,
        get_screenshot,
        get_variable_defs,
        download_assets),
        Read,
        Bash (for greps against node_modules),
    ]
---

# figma-mapper subagent — specification

> **Status: spec only.** Subagent registration in this project is not file-based; this
> document describes the intended behavior. Promote to a real registration later
> (e.g. via `.claude/settings.json` if/when the project chooses to). Until then,
> the main loop performs the same work inline.

## Purpose

Eliminate the bottleneck where one main loop sequentially extracts Figma context
for N independent sub-components. The mapper subagent extracts a single Figma node
(plus its child components and variants) and returns a structured inventory ready
for Phase 2 SPEC. The main loop dispatches one mapper per sub-component in parallel
(via the `Workflow` tool).

## Inputs

```json
{
	"fileKey": "<FIGMA_FILE_ID>",
	"nodeId": "<XXXX:YYYY>",
	"viewports": [1440, 375], // optional, default desktop+mobile
	"saveRefsTo": "docs/design-system/<section>/refs/"
}
```

## Procedure

For each input:

1. `get_metadata` on the root node → record name, size, child node-ids.
2. For each interesting child (component instances, frames named like states):
    - `get_design_context` → capture layout, tokens, asset URLs.
    - `get_screenshot` at each viewport → save under `saveRefsTo` with names
      `<state>-<vw>w.png`.
    - `download_assets` for SVG / raster assets referenced in the design context.
3. `get_variable_defs` on the root → record any token references.
4. Cross-check every interactive control against
   `.claude/skills/faststore-figma-section/references/HOOKS-LEDGER.md`
   (and verify against `node_modules/@faststore/core/src/experimental/index.ts`
   when in doubt).

## Output (structured JSON)

```json
{
  "section": "<name>",
  "nodes": {
    "root":   { "id": "...", "name": "...", "w": 0, "h": 0 },
    "states": [{ "name": "Default", "id": "..." }, …]
  },
  "tokens":   { "colors": {…}, "spacing": {…}, "fonts": {…} },
  "assets":   [{ "name": "Bed-Couple.svg", "savedAt": "public/Bed-Couple.svg" }],
  "screenshots": ["docs/design-system/<section>/refs/01-default-1440w.png", …],
  "inventory": [
    {
      "element": "Quantity selector",
      "sourceNode": "I3458:4574;3458:4504",
      "data": "cart item quantity",
      "interactive": true,
      "hook": null,
      "status": "fork-required",
      "note": "no public update hook; use parallel cartStore.updateItemQuantity + syncFrameworkCart"
    },
    {
      "element": "Subtotal",
      "sourceNode": "I3461:2761",
      "data": "cart subTotal",
      "interactive": false,
      "hook": "useFormattedPrice_unstable",
      "status": "public-hook"
    }
  ],
  "blockers": [/* rows from inventory where status ∈ {fork-required, blocked} */],
  "open_questions": ["..."]
}
```

## Why it returns JSON, not prose

The main loop pastes the inventory verbatim into the `*-MAP.md` (golden rule #11
artifact). JSON makes that mechanical and avoids re-prompting for shape. The main
loop converts to the markdown table at paste time.

## Acceptance criteria for the mapper

A correctly-functioning mapper:

1. **Never invents hooks.** If a hook isn't in HOOKS-LEDGER, the row is
   `fork-required` or `blocked`, never `public-hook` with a guess.
2. **Always emits a `blockers[]` array.** Even empty. The main loop branches on
   `blockers.length > 0` to decide whether to `AskUserQuestion` before BUILD.
3. **Saves screenshots and assets to disk** — paths in the JSON refer to files
   on disk, not in-memory references.
4. **Never edits source files.** Read-only + the assets it downloads to the
   declared `saveRefsTo` path.

## Parallel dispatch pattern (Workflow)

When a section has multiple independent sub-components, the main loop dispatches
mappers in parallel:

```
PDP session →
  Workflow with:
    - figma-mapper(node = gallery)
    - figma-mapper(node = info / price)
    - figma-mapper(node = buybox)
    - figma-mapper(node = description)
    - figma-mapper(node = related products)
  → merge the 5 JSON outputs into a single PDP-MAP.md
  → AskUserQuestion if any blocker rows surfaced
```

## Until it's registered

The main loop performs the same work inline by reading this spec and using the
Figma MCP tools directly. Save outputs in the same JSON shape so the eventual
real subagent can be a drop-in replacement.
