---
name: faststore-cms-content-push
description: >-
    Push/upload/sync/publish a FastStore **v3** storefront's local CMS content
    (cms/content/*.json — home, globalSections, globalHeaderSections,
    globalFooterSections) to the VTEX **legacy Headless CMS** via app-token auth.
    Use this for FastStore v3 stores (discovery.config.js `contentSource` is `CMS`
    or absent) whenever a developer wants to publish section content, sync home.json
    to the CMS, push global header/footer content, apply changes made to cms/content
    files, or "deploy"/"upload" storefront content — even if they don't name the
    script. This pushes CONTENT (the props of each section), which is different
    from `vtex content generate-schema/upload-schema` (which registers field
    DEFINITIONS for the CMS editor). For content, use this skill. NOTE: for FastStore
    **v4** (new CMS / Content Platform, `contentSource: { type: 'cp' }`) use the
    `faststore-cms-content-push-v4` skill instead — this v3 skill does not work there.
---

# FastStore CMS Content Push (v3 / legacy Headless CMS only)

> ⚠️ **FastStore v3 ONLY — legacy Headless CMS.** This skill targets the **legacy
> Headless CMS** via the admin-cms GraphQL `publishByReleases` flow. It applies to stores
> whose `discovery.config.js` has `contentSource` set to `CMS` (or absent). It does **not**
> work for FastStore **v4**, whose content lives in the new CMS / **Content Platform**
> (`contentSource: { type: 'cp' }`) and uses a completely different API and content shape.
>
> **For FastStore v4, use the sibling skill [`faststore-cms-content-push-v4`](../faststore-cms-content-push-v4/SKILL.md).**
> How to tell: open `discovery.config.js` → if `contentSource.type` is `cp`, it's v4 → use
> the v4 skill; otherwise it's v3 → use this one.

Publish the section content defined in a FastStore project's `cms/content/*.json`
to the VTEX **legacy Headless CMS**, without opening the admin UI. Each JSON file maps to
one CMS document (by `contentType`); the script reads the document's current published
version and republishes it with the desired sections.

## When to use

- "Push / upload / publish / sync the home content" (or global header/footer).
- After editing `cms/content/home.json` (or any `cms/content/*.json`) and wanting it live.
- Changing a section's props (e.g. a shelf's collection id, a banner image, a config value)
  and needing the storefront to reflect it.

This is **content**, not schema. If the task is about making new fields appear in the
CMS **editor** (e.g. you added a prop to a `cms/faststore/components/*.jsonc`), that's
`vtex content generate-schema` + `upload-schema` (toolbelt) — a different flow.

## Prerequisites

1. Run from the **project root** of a FastStore store (where `cms/content/` and
   `discovery.config.js` live). The script resolves paths from the current working dir.
2. **VTEX app credentials** (NOT the toolbelt `vtex login` session). Provide either:
    - env vars `VTEX_APP_KEY` and `VTEX_APP_TOKEN`, or
    - a `.env` file at the project root containing those keys.
      These are exchanged for an auth token at `vtexid.../apptoken/login`. The app key/token
      must belong to a user/role with CMS publish permission.
3. `tsx` available (FastStore projects already depend on it; the script runs under
   `node --import tsx`).

## How to run

From the project root:

```bash
# Export live Headless CMS → cms/content/*.json (read-only; Phase 0 / backup)
node --import tsx <skill-dir>/scripts/cms-push-content.ts --pull

# Preview only — shows current vs desired sections, applies nothing
node --import tsx <skill-dir>/scripts/cms-push-content.ts --diff-only

# Default push — adds NEW sections, but PRESERVES existing sections' props
node --import tsx <skill-dir>/scripts/cms-push-content.ts

# Force push — JSON is the source of truth, overwrites props of ALL sections
node --import tsx <skill-dir>/scripts/cms-push-content.ts --force
```

Replace `<skill-dir>` with this skill's directory. If the project still has a
`yarn cms:push` script, that's the old in-repo copy; prefer this skill.

### Flags

| Flag                   | Effect                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `--pull`               | Export live CMS documents into `cms/content/` (and `landingPage/` subfolder when multi-doc). No publish. |
| `--diff-only`          | Show what would change (section names: current vs desired). Apply nothing.                               |
| `--force`              | Overwrite props of **all** sections from JSON (see the gotcha below).                                    |
| `--only a,b`           | Only process these `contentType`s, e.g. `--only home,globalSections`.                                    |
| `--account <name>`     | VTEX account. Else `VTEX_ACCOUNT` → `NEXT_PUBLIC_STORE_ID` → `discovery.config.js` `api.storeId`.        |
| `--builder <id>`       | CMS builder id (default `faststore`).                                                                    |
| `--content-dir <path>` | Content dir (default `<cwd>/cms/content`).                                                               |

## The most important thing: default vs `--force`

This trips people up, so internalize it:

- **Default mode preserves the props of sections that already exist in the CMS.** It
  only inserts JSON data for sections that are _new_ (not yet on the document). This is
  a safety default so a routine push doesn't clobber edits made in the CMS admin.
- **To update the props of an existing section** (e.g. you changed a shelf's `clusterId`
  in `home.json`, added `whatsappNumber` to `GlobalConfig`, or swapped a banner image),
  you **must** use `--force`. Without it, the script reports "Already in sync" / keeps the
  old CMS props and your edit silently won't take effect.
- `--diff-only` compares **section names only**, not prop values — so it will say a
  document is in sync even when props differ. Use it to sanity-check structure, then
  `--force` to actually apply prop changes.

Rule of thumb: **structural change only (adding/removing sections) → default is fine;
any prop edit to an existing section → `--force`.**

`--force` also regenerates unique ids per section, which is what lets a document hold
several same-named sections (e.g. three `ProductShelf`s, two `BannerGrid`s) without them
collapsing into one.

## Content file format

Each `cms/content/<contentType>.json`:

```json
{
	"contentType": "home",
	"name": "Home",
	"sections": [
		{
			"name": "HeroBanner",
			"data": {
				/* section props */
			}
		},
		{ "name": "ProductShelf", "data": { "searchProps": { "type": "cluster", "clusterId": "157" } } }
	]
}
```

- `contentType` must match an existing CMS document (`home`, `globalSections`,
  `globalHeaderSections`, `globalFooterSections`, or a custom page type). If the document
  doesn't exist yet, create it once in the CMS admin, then re-run.
- `name` of each section must match a registered component `$componentKey`
  (the same key used in `src/components/index.tsx`).
- `data` is the section's props — exactly the shape that component reads.

## Typical workflows

**Apply a prop change to the live home (e.g. new collection id):**

1. Edit `cms/content/home.json`.
2. `... cms-push-content.ts --diff-only` to eyeball structure.
3. `... cms-push-content.ts --force` to publish the new props.
4. Reload the storefront to confirm.

**Add a brand-new section to a page:** add it to the JSON, then a default push
(`... cms-push-content.ts`) is enough — new sections always take their JSON data.

**Push only one document:** `... cms-push-content.ts --force --only home`.

## Persisted-query hashes (advanced)

The script talks to the admin CMS through two GraphQL operations identified by
SHA-256 _persisted-query_ hashes:

- `initializationDataAndContent` — **reads** a document's current version + sections.
- `publishByReleases` — **publishes** the new sections.

Key facts so you don't mistake these for project secrets:

- **They are not account-specific.** The hash is derived from the query text the
  `vtex.admin-cms` app ships, so the same values work for every VTEX account on the
  same CMS app version. `eplusfaststore` isn't special.
- **They are versioned constants, not secrets** — so the defaults live in the script,
  not in `.env`. Putting them in `.env` would force every developer to fill in a value
  that's identical for everyone, for no benefit.
- **They only change when VTEX releases a new admin CMS** (rare). Symptom:
  `PersistedQueryNotFound` on publish.

If that day comes, override without editing the script via env vars:

```bash
VTEX_CMS_HASH_INIT=<new-hash> VTEX_CMS_HASH_PUBLISH=<new-hash> \
  node --import tsx <skill-dir>/scripts/cms-push-content.ts --force
```

**How to capture fresh hashes:** open the VTEX admin → Storefront → Content, open
DevTools → Network → filter `graphql`. Loading a content document fires
`initializationDataAndContent`; publishing/saving fires `PublishByReleases`. In each
request payload read `extensions.persistedQuery.sha256Hash` and use those values.

(Fully future-proof alternative: send the complete GraphQL query text inline instead of
a persisted-query hash — no hashes to maintain. Requires capturing each query document
once. Ask if you want the script refactored this way.)

## Troubleshooting

- **`Missing VTEX_APP_KEY and VTEX_APP_TOKEN`** — set them as env vars or in a project
  `.env`. The toolbelt `vtex login` does NOT help here; this flow uses app-token auth.
- **`Auth failed`** — the app key/token are wrong/revoked, or lack CMS permission.
- **`No document found for "<type>"`** — that CMS document doesn't exist yet; create it
  once in the CMS admin (Storefront → Content) and re-run.
- **Your edit didn't show up** — you almost certainly need `--force` (see the gotcha).
- **`PersistedQueryNotFound`** — VTEX shipped a new admin CMS version and the persisted-query
  hashes are stale. Re-capture them (see "Persisted-query hashes" above) and pass them via
  `VTEX_CMS_HASH_INIT` / `VTEX_CMS_HASH_PUBLISH`, or update the defaults in the script.
