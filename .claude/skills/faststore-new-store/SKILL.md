---
name: faststore-new-store
description: >-
    Bootstrap a NEW VTEX FastStore v4 storefront project so the rest of the FastStore
    skill set can run against it. Load this ONCE at the start of a fresh store — when the
    repo has just been scaffolded/cloned and you need to wire its identity (account, CP
    project, branch, auth), write a thin store-specific CLAUDE.md, agree the catalog-write
    policy, and run the first schema + content flow. Triggers on: "set up a new store",
    "bootstrap this storefront", "new FastStore project", "we're starting a new client
    store", "configure discovery.config.js / .env for this store".
---

# FastStore — New-store bootstrap

Run this the first time you touch a fresh FastStore v4 repo. It wires the store's identity
so every other skill (`faststore-storefront`, `faststore-cms-content-push-v4`,
`faststore-branch-development`, `faststore-figma-section`) works against real config values
instead of guesses. Everything here is **store-specific** and lives in the repo's own
per-project layer (`discovery.config.js`, `.env`, `CLAUDE.md`) — it is NOT part of the
reusable skill set.

> **Do NOT copy another store's `CLAUDE.md`.** Cross-store copying is exactly how a foreign
> account / CP project / brand name leaks into a new repo. Write the new store's `CLAUDE.md`
> from scratch (step 3) and let it POINT to the skills rather than duplicate them.

## Checklist

### 1. Confirm store identity in `discovery.config.js`

- `api.storeId` → the **VTEX account** (e.g. the account you `vtex login` into).
- `contentSource` → `{ type: 'cp', project: '<cp-project>' }` for a Content Platform (v4)
  store. **If `contentSource.project` is missing, ASK the user for the CP project name** and
  set it. Do not invent it — it's the Schema-Registry / content namespace and a wrong value
  silently pushes to the wrong place.
- Do **not** add a `branch` field to `discovery.config.js` — the framework `contentSource`
  has no such field; branch selection is `.env` + preview querystring only (see
  `faststore-branch-development`).

### 2. Create `.env` from `.env.example`

Copy `.env.example` → `.env` and fill:

- `VTEX_APP_KEY` / `VTEX_APP_TOKEN` — app-token auth for the CP push/branch tooling.
- `VTEX_ACCOUNT` — the account (also fixes a storeId-parse foot-gun in the push script).
- `CP_AUTHOR` — a registered CP user email (author on branch commits).
- `VTEX_CP_BRANCH` — only for branch work; **ASK the user the homolog/feature branch name**
  when they want to develop on a branch (see `faststore-branch-development`).

**Never read the credential values back** (golden rule) — the scripts read `.env` themselves.

### 3. Write a thin, store-specific `CLAUDE.md` — from scratch

It should be a short orientation file that:

- States the store's **identity** (account, CP project) as plain facts.
- States the **catalog-write policy** agreed in step 4 (the store's golden-rule-#15
  equivalent).
- **Points to the skills** (`faststore-storefront` = start here; the Figma pipeline; the v4
  content-push skill; branch development) rather than duplicating their procedures.
- Carries the framework golden rules (never edit `.faststore/`, use the framework not
  Next.js directly, schema generate→flatten→upload gate, the CMS-upload confirmation gate,
  the no-`rm` rule). Copy the **rules**, not another store's **facts**.

### 4. Agree the catalog-write policy with the user

Ask explicitly: **is this store already live in production?**

- If **yes** → the VTEX catalog is **read-only** for us; we own only the FastStore layer
  (CMS content + schema, sections, theme, read-only BFF GraphQL). Record this as the store's
  golden-rule-#15 equivalent in `CLAUDE.md`, and note that `faststore-catalog-product` is
  **off-limits** for this store (including `--dry-run`, which authenticates against the live
  account).
- If **no / greenfield sandbox** → catalog writes via `faststore-catalog-product` may be in
  scope; still confirm before any write and prefer `--dry-run` first.

Do not assume — the answer changes which skills are even allowed to run.

### 5. First schema + content flow

- **Schema:** generate → **flatten** → verify → upload, via the v4 push skill
  (`faststore-cms-content-push-v4` §6b). Generate with the `-l` core base; never skip the
  flatten step (un-flattened uploads leave the CMS Admin with no editable fields). Upload is
  behind the confirmation gate — run `vtex whoami`, confirm the account matches
  `discovery.config.js` `api.storeId`, state exactly what goes where, wait for an explicit
  "yes".
- **Content:** push `cms/content/*.json` via the same skill's push script. On a branch, use
  `faststore-branch-development` (resolve name→id, `--diff`/`--pull` before pushing, verify
  on the production/PR preview URL).

## After bootstrap

- `faststore-storefront` is the start-here skill for all subsequent development.
- `faststore-figma-section` (+ `impeccable`) for any Figma-driven section.
- Keep store facts in the per-project layer (`discovery.config.js`, `.env`, `CLAUDE.md`,
  `docs/design-system/`, memory) — never in the skills.
