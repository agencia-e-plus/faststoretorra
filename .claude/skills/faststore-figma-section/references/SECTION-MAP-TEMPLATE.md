# `<SECTION>` — MAP

> Copy this file to `docs/design-system/<section>/<SECTION>-MAP.md` at the start of
> Phase 2 (SPEC) of the `faststore-figma-section` skill pipeline and fill each
> section in place. Don't delete unfilled sections — leave them with `(none)` so the
> gap is visible in review.

## Figma reference

- File: `<FIGMA_FILE_ID>` (the key from the Figma URL: `figma.com/design/<FIGMA_FILE_ID>/...`)
- Section node: `<XXXX:YYYY>`
- Component / state nodes (one row per variant):

| State                          | Node id     | Width | Height | Notes |
| ------------------------------ | ----------- | ----- | ------ | ----- |
| Default                        | `XXXX:YYYY` | —     | —      | —     |
| (Hover)                        | …           | …     | …      | …     |
| (Empty / Filled / Loading / …) | …           | …     | …      | …     |

## Reference screenshots

Saved under `docs/design-system/<section>/refs/`:

```
01-<section>-full.png      # whole section
02-<state>.png             # each state
```

Pulled via Figma MCP:

```
get_screenshot fileKey=<FIGMA_FILE_ID> nodeId=<id> maxDimension=1920
```

## Figma → API inventory

For every visible element, name the data source. Required before ExitPlanMode.
Cross-check hooks against `references/HOOKS-LEDGER.md` in this skill.

| Element                    | Source node | Data / API                                      | Interactive? | Hook                       | Status          |
| -------------------------- | ----------- | ----------------------------------------------- | ------------ | -------------------------- | --------------- |
| Example: product name      | `…`         | `useProductQuery` data.product.isVariantOf.name | No           | `useProductQuery_unstable` | `public-hook`   |
| Example: cart qty selector | `…`         | parallel cartStore.updateItemQuantity           | Yes          | none public                | `fork-required` |

Status legend:

- `public-hook` — exported by `@faststore/core/experimental`, `@faststore/sdk`, or `@faststore/ui`
- `fork-required` — need to fork a native component or wrap with a parallel store
  (see HOOKS-LEDGER for the wrap-via-parallel-store pattern)
- `scope-cut` — explicit removal sign-off from user
- `blocked` — neither a hook nor a fork works; waiting on VTEX / design change

Any row in `fork-required` / `blocked` ⇒ `AskUserQuestion` before BUILD.

## Implementation map

Which extension point per piece of the section. Pick one per row:

| Piece                 | Extension point                   | Path                                                      |
| --------------------- | --------------------------------- | --------------------------------------------------------- |
| Example: shell        | new custom section                | `src/components/sections/<Section>/<Section>.tsx`         |
| Example: inner slot   | override via getOverriddenSection | `src/components/sections/<Section>/<Section>.tsx`         |
| Example: styles       | scoped SCSS module                | `src/components/sections/<Section>/<section>.module.scss` |
| Example: CMS schema   | jsonc file                        | `cms/faststore/components/cms_component__<section>.jsonc` |
| Example: registration | section registry entry            | `src/components/index.tsx`                                |

## Assets to export

| Asset               | Figma node | Destination         | Reason      |
| ------------------- | ---------- | ------------------- | ----------- |
| Example: brand icon | `…`        | `public/<File>.svg` | navbar chip |

Remember: `public/` only serves files at root; subdirectories are dropped
(see FRAMEWORK-CONSTRAINTS).

## Open questions

- (none yet)

## Verification log

Filled at the end of Phase 6 (VERIFY), one bullet per state with the screenshot.

- **Default** — `docs/design-system/<section>/verify/01-default-1440.png` — matches
  Figma node `XXXX:YYYY` at 1440×900 (colors X, Y; spacing Z verified by
  `preview_inspect`).
- **(Hover / Empty / …)** — …

## Retrospective (Phase 8)

Filled at session end.

### What worked

- (list concrete techniques that paid off)

### What didn't work

- (list failures, each with a root cause and the artifact that should change to
  prevent recurrence)

### Memory write-throughs

- (constraints / patterns saved to user MEMORY.md)
