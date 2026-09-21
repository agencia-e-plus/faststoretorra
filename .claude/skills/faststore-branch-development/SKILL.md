---
name: faststore-branch-development
description: >-
    Develop a VTEX FastStore v4 storefront on a NON-main CP branch (homolog /
    feature branch) — both the git code branch and the Content Platform (CP)
    content branch. Load this ONLY when the user asks to develop, edit content,
    push content, or verify on a new/homolog/feature branch. Covers: asking for &
    persisting the branch + CP name to .env, resolving the CP branch name → UUID,
    GET-ing the entries that already exist on the branch so we EDIT them instead of
    duplicating, pushing content to that branch (behind the golden-rule #13
    confirmation gate), and — critically — VERIFYING on the PRODUCTION preview URL
    with Playwright because CP branch content does NOT render on localhost.
    Triggers on: "develop on a new branch", "homolog branch", "push content to the
    homolog/feature branch", "edit the branch content", "test/verify on the branch
    preview", "branch preview link".
---

# FastStore — Developing on a Branch (homolog / feature)

Load this skill **only** when the user is working on a **non-`main` CP branch**. For
normal `main`-branch work use `faststore-storefront` + `faststore-cms-content-push-v4`.

## THE core model — Data Plane (published) vs Control Plane (branches)

Verified from `@faststore/core/src/server/content/service.ts` + `@vtex/client-cp`:

- A **normal page load** on ANY deployment (production **and** WebOps PR previews, plain URLs)
  calls `getEntry` → the **Data Plane** `/api/content-platform/data/…` with **no branch param**.
  It serves only **PUBLISHED** content.
- **Branch** content lives in the **Control Plane** and is read **only** by `previewEntryById` →
  `/api/content-platform/manage/…/preview/…?branchId=…`, which is triggered **only** by an
  `/api/preview?…versionId={branchId}` querystring.
- There is **NO env var / discovery.config / WebOps setting** to make a deployment default to a
  non-`main` CP branch — `branchId` is _only ever_ sourced from the preview querystring (searched
  the whole core + client-cp). **This is by design**: unpublished branch content never leaks into a
  live deployment.

**Consequence (the #1 confusion):** CP branch commits will **never** show on a plain URL — not on
production, not on the PR preview — until the branch is **MERGED/published in the CP Admin** (which
promotes it to the Data Plane and makes it live on production too). To review a branch WITHOUT
publishing, the `/api/preview?…versionId={branchId}` link is the **intended and only** mechanism:

- **PR-preview host + preview querystring** → branch CODE + branch CONTENT (the full staging view).
- Generate all page links: `cp-push-content.mjs --branch <name> --preview-host <sfj-hash-domain> --preview-links`.

## Why a branch is different (read this first)

1. **CP branch content does NOT preview on localhost.** The dev server reads page
   content from the remote CP **`main`** view. A branch's content is visible **only**
   on the **production preview URL**, e.g.
   `https://{account}.vtex.app/api/preview?contentType=home&documentId={entryId}&versionId={branchId}&locale=pt-BR`.
   → **Verify branches on the production preview URL, driven by Playwright.** Never
   claim a branch change is "verified" from localhost.
    - **`versionId` in the preview URL is the CP BRANCH id** (not a per-entry content
      version — verified empirically; passing an entry-version id falls back to `main`).
      `documentId` is the page entry's id on the branch.
    - **CODE vs CONTENT split — critical:** this preview renders the **production (`main`)
      BUILD + the branch's CONTENT**. It does **NOT** run the branch's code. So new branch
      **components/SCSS** (e.g. a redesigned section that reads a new prop shape) will
      **render nothing/wrong** here until the branch is **deployed via WebOps** and viewed
      on **that deploy's own URL**. If pushed content "doesn't show," first check whether the
      rendering **code** is live on the build you're viewing — don't assume the content push failed.
2. **`main`'s branch id is the string `"main"`; every other branch has a UUID.**
   Commits/entries/deletes key off the **UUID**, not the human name. Always resolve
   the branch **name → id** before any CP call.
3. **The schema registry is branch-GLOBAL.** A homolog branch reuses `main`'s
   registered schema — **no per-branch schema work**. But a schema `upload-schema`
   affects `main`'s Admin too, so only touch the schema if a field actually changed.
4. **Branches are created in the CP Admin → Branches page, not from the repo.** Our
   tooling resolves an existing branch and STOPS with a clear message if it's missing.
5. **Code vs content:** _code_ changes (components/SCSS) still hot-reload on localhost
   as usual; only _content_ (section props / order / new page sections) is branch-gated.

## CP branch API (Control Plane "manage" — unofficial, used by the Admin)

Base: `https://{account}.myvtex.com/api/content-platform/manage/{account}/{cpName}`

| Purpose                         | Call                                                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| List branches → resolve name→id | `GET /branches` → `[{id,name,storeId,…}]` (`main`.id == `"main"`; others are UUIDs)                              |
| Entries already on a branch     | `GET /branches/{branchId}/entries?stores=&contentTypes=&pageSize=50` → `{entries:[{id,contentTypeId,name,tag}]}` |
| Commit content to a branch      | `POST /branches/{branchId}/commits` `{author,contentTypeId,message,data}` → `{id,hash,entryId}`                  |
| Create branch                   | `POST /branches` — **do NOT use; create branches in CP Admin**                                                   |

> Preview URL = `…/api/preview?contentType={ct}&documentId={entryId}&versionId={branchId}&locale=…`.
> `versionId` is the **branch id** (from `GET /branches`), and `documentId` is the page entry's id
> on the branch. `cp-push-content.mjs --branch <name> --preview-links` builds these for you.

Auth = VTEX app-token (`VTEX_APP_KEY`/`VTEX_APP_TOKEN`) → `VtexIdclientAutCookie`, same
as the v4 content push. The `cp-push-content.mjs` script does all of this for you.

## The flow

### Phase A — Setup & persist

1. **Ask the user the CP branch name** used for this work (e.g. `homolog`). Persist it
   to `.env` as `VTEX_CP_BRANCH=<name>` (already documented in `.env.example`). If it's
   already set, confirm it matches what the user wants this session.
2. **Confirm the CP name.** It lives in `discovery.config.js` → `contentSource.project`
   (`<your-cp-project>`); the account is `api.storeId` (`<your-account>`). For a
   brand-new project where `contentSource.project` is missing, ask the user for the CP
   name and set it (plus `api.storeId`). Also ensure `CP_AUTHOR` (a registered CP user
   email) is set in `.env` or ready to pass via `--author`.
3. **Git:** branch off the default branch for the _code_ (golden rule #8), if not already.

### Phase B — Resolve branch & GET existing content (no duplicates) — MANDATORY

Run the read-only listing first so you edit existing entries instead of creating dupes:

```
node .claude/skills/faststore-cms-content-push-v4/scripts/cp-push-content.mjs \
  --branch <name> --list
```

- It resolves and prints `🌿 Branch "<name>" → id <UUID>` and the existing entries.
- **If the branch is missing**, the script stops with:
  `Branch "<name>" not found … Create it in the CP Admin → Branches page first`.
  Relay that to the user and pause — do not attempt to create the branch.

### Phase C — Push content to the branch

**FIRST reconcile local with live (pull-before-push):** a push commits the WHOLE entry, so
if the user edited/removed sections in the CP Admin, run `--diff` then `--pull` to sync the
local `cms/content/*.json` before you edit — otherwise the push clobbers their edits.

```
node .../cp-push-content.mjs --branch <name> --only home --diff   # what changed
node .../cp-push-content.mjs --branch <name> --only home --pull   # sync local ← live
```

Then make ONLY your intended section change on top of the pulled file and push. (A code-only
change — component/SCSS — needs NO content push; it ships via the WebOps code deploy.)

Edit the local `cms/content/*.json` as usual, then push to the branch.
**Golden rule #13 confirmation gate applies to every branch commit:** before running a
real (non-`--dry-run`) push, run `vtex whoami`, read `discovery.config.js`
(`contentSource.project` / `api.storeId`), state **exactly** account / CP store / branch
/ content-types that will be written, and **wait for an explicit "yes"**. Never
auto-confirm.

```
# 1) dry run — confirms name→id and that it targets /branches/{UUID}/commits, posts nothing
node .../cp-push-content.mjs --branch <name> --only home --dry-run
# 2) real push (after the user says "yes")
node .../cp-push-content.mjs --branch <name> --only home --author <you@company.com>
```

Schema only if a field changed: generate → **flatten** → verify → upload (see
`faststore-cms-content-push-v4` §6b). Remember schema is branch-global.

### Phase D — Verify on the PRODUCTION preview (Playwright, never localhost)

**The definitive branch test model — branch CODE + branch CONTENT together** (verified
2026-07-13): open a PR for the git branch → WebOps builds it and posts a **PR preview URL**
(e.g. `https://sfj-<hash>--<account>.preview.vtex.app`) → append the **same `/api/preview`
querystring** to THAT domain:

```
https://sfj-<hash>--<account>.preview.vtex.app/api/preview?contentType=home&documentId={entryId}&versionId={branchId}&locale=pt-BR
```

| URL                                                            | Code             | Content          |
| -------------------------------------------------------------- | ---------------- | ---------------- |
| `https://{account}.vtex.app/api/preview?…versionId={branchId}` | `main` build     | branch           |
| PR preview URL (plain)                                         | **branch** build | published `main` |
| **PR preview URL + `/api/preview?…versionId={branchId}`**      | **branch** build | **branch** ✓     |

The plain PR preview renders published `main` content — so a section whose key only exists in
branch content won't show there, and legacy sections render with `main`'s props.

**The `sfj-<hash>` is per-BUILD, not per-branch.** Every push to the branch triggers a new WebOps
build with a NEW hash; the previous URL 404s. After pushing code, grab the FRESH preview URL from
the updated PR — an old `sfj-<hash>` link is stale. (Content pushes to the CP branch do NOT rebuild
the site; only code pushes do.)

Get the preview link(s) and inspect with the Playwright MCP:

```
node .../cp-push-content.mjs --branch <name> --preview-links          # auto-build URLs
# or use the exact link the user pasted; prepend the PR-preview domain for code+content
```

Then: `browser_navigate` → `browser_snapshot` / `browser_take_screenshot`, check the
change against the reference, and report a real visual comparison. If the user pasted a
preview link, use theirs. State clearly that this is the production-preview verification
(localhost cannot show branch content).

**If pushed content doesn't render, confirm the CODE is live before blaming the push.**
The preview runs the **`main` build**, so a section whose NEW code lives only on the branch
won't render the new content there. Verify what the page actually received via
`browser_evaluate` on `window.__NEXT_DATA__.props` (`globalSections` / `page.sections`) — if
the correct content is present in `__NEXT_DATA__` but nothing renders, the **rendering code
isn't deployed** (deploy the branch via WebOps and view its own URL), not a content problem.

### Phase E — Handoff

**MANDATORY DONE-GATE — always hand back the preview URL(s).** Whenever you finish a section
and push it to the CP branch, your final message MUST include the ready-to-click
**`/api/preview` link(s) with the correct `contentType`** for the page(s) the change affects
(home / plp / pdp / search — a global header/footer change is verified on `home`). Point them at
the current WebOps PR-preview host so it's branch code + branch content. Generate them with:

```
node .../cp-push-content.mjs --branch <name> --preview-host <sfj-hash>--<account>.preview.vtex.app --preview-links
```

Never end a "section pushed to the branch" turn without the preview URL(s) — the user reviews on
those links. If the fresh `sfj-<hash>` isn't known yet (WebOps still building), give the
production-domain link and say the PR-host one needs the new build's hash.

Merging the branch into `main` happens in the **CP Admin** (user action). Note it; don't
automate merges.

## Guardrails

- Never create or merge CP branches from the repo — Admin only.
- Every branch commit/upload is behind the golden-rule #13 confirmation gate.
- Don't put the branch name in `discovery.config.js` — the framework `contentSource`
  has no `branch` field and the deployed build serves `main`. Keep it in `.env`.
- Locale-varying content per branch (the Admin's `switch/varyByKeys/defaultCase`
  wrapper) is out of scope for the push script — it writes the flat `data.{seo,sections}`
  shape that already works on `main`.
