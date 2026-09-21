---
name: faststore-cms-content-push-v4
description: >-
    Push/upload/publish a FastStore **v4** storefront's local content
    (cms/content/*.json — home, globalHeaderSections, globalFooterSections,
    landingPage, …) to the VTEX **new CMS (Content Platform / CP)** by committing
    entries to the `main` branch via the Control Plane manage API. Use this for any
    FastStore v4 project (discovery.config.js has `contentSource: { type: 'cp' }`)
    when a developer wants to publish section content from code instead of authoring
    it manually in the Admin. This is the **v4 / Content Platform** counterpart of
    `faststore-cms-content-push` (which is **v3 / legacy Headless CMS only**). It
    pushes CONTENT (section props) via `scripts/cp-push-content.mjs`; registering the
    field DEFINITIONS (schema) is the separate, branch-global generate → flatten →
    upload flow driven by this skill's bundled `scripts/gen-schema.py`,
    `scripts/flatten-custom-components.mjs`, and `scripts/upload-schema.py`. Also load
    this skill whenever you add/rename/retype a section's CMS props or register a new
    section, not only for content pushes.
---

# FastStore v4 CMS Content Push (Content Platform)

Publish local `cms/content/*.json` straight to the **new CMS (Content Platform, CP)**
without opening the Admin. Each JSON file maps to one CP **entry** (by `contentType`);
the script commits it to the `main` branch and **upserts** — it updates the existing
entry instead of creating a duplicate.

> **v4 only.** For FastStore **v3** (legacy Headless CMS, `contentSource` is `CMS`/absent),
> use the sibling skill **`faststore-cms-content-push`** instead. The two CMSs are
> different systems with different APIs and content formats — don't cross them.

> **⚠️ After a push, DO NOT poll/wait for VTEX to converge — hand the chat back.**
> Once the push command returns its HTTP status (e.g. `POST commits: 200`), report
> that result and **stop**. Do **not** restart the dev server, reload the page, or
> re-fetch in a loop to watch the storefront pick up the change — CP propagation +
> dev-server content re-read can take a while and burns tokens for nothing. The user
> watches progress in the **VTEX Admin** (`admin/headless-cms/faststore` / Content
> Platform) and will tell you if it succeeded or paste the error if it failed. Only
> act again when the user comes back with a result. The single exception is a
> **local-only schema-generation** step (no network), which is safe to verify inline.

## When to use

- "Push / publish / upload the home (or global header/footer) content" on a **v4** store.
- After editing `cms/content/*.json` and wanting it live without authoring in the Admin.
- The store's `discovery.config.js` has `contentSource: { type: 'cp', project: '<storeId>' }`.

## How it differs from the v3 skill

|                 | v3 skill (`faststore-cms-content-push`) | this v4 skill                                            |
| --------------- | --------------------------------------- | -------------------------------------------------------- |
| CMS             | Headless CMS (legacy)                   | new CMS / Content Platform (CP)                          |
| `contentSource` | `CMS` or absent                         | `cp`                                                     |
| API             | admin-cms GraphQL `publishByReleases`   | Control Plane `manage/.../branches/main/commits`         |
| Content shape   | `sections: [{name,data}]`               | `data: { seo?, sections:[{ $componentKey, ...props }] }` |
| Identity        | document per contentType                | entry per contentType (singleton) or per slug            |

The script **reads the same `cms/content/*.json`** (legacy `[{name,data}]` shape) and
translates it to the CP format, so one set of content files serves both worlds.

## Two separate flows — SCHEMA vs CONTENT (read this first)

CP has two independent halves. Know which one your change needs — they use different
scripts and have different scopes:

|                                   | **SCHEMA** (field DEFINITIONS the CP Admin form shows)                          | **CONTENT** (the rendered props)                                                   |
| --------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Source                            | `cms/faststore/components/*.jsonc` + content-type allow-lists                   | `cms/content/*.json`                                                               |
| Scripts (this skill's `scripts/`) | `gen-schema.py` → `flatten-custom-components.mjs` → `upload-schema.py`          | `cp-push-content.mjs`                                                              |
| Scope                             | **branch-GLOBAL** — one registry serves `main` + every branch                   | **branch-scoped** (`--branch <name>`)                                              |
| When                              | you add/rename/retype a section prop, a new component, or a content-type `$ref` | you change what a page actually renders (section order / props / new page section) |
| Gate                              | golden-rule #13 (`upload-schema.py` is a live write)                            | golden-rule #13 (every real push)                                                  |

**Order for a NEW section: SCHEMA first, then CONTENT** — a content push validates
against the registered schema, so an unregistered `$componentKey` is silently stripped.
A pure **component/SCSS** change needs **neither** — it ships via a code deploy (git →
WebOps). Schema is why `faststore-branch-development` (branch _content_) doesn't cover it:
schema upload is identical regardless of branch. See the schema flow in
**[Registering the schema](#registering-the-schema-store-agnostic)**.

## Prerequisites

1. Run from the **project root** of a FastStore **v4** store (`cms/content/`,
   `discovery.config.js`, and a registered `cms/faststore/schema.json` present).
2. **`contentSource: { type: 'cp', project: '<storeId>' }`** in `discovery.config.js`
   (the `project` must match the account's CP store id, e.g. the same as `api.storeId`).
3. **Schema registered** in the CP Schema Registry (`vtex content upload-schema` of a
   schema whose `$id` is `<account>.<storeId>`). Without it the Admin/runtime can't
   resolve content types. See **[Registering the schema — store-agnostic](#registering-the-schema-store-agnostic)**.
4. The **`main` branch must exist** in the CP for the store. If publishing returns
   `BRANCH_NOT_FOUND: main`, create it once in the Admin (Branches page) — it can't be
   created from this repo.
5. **VTEX app credentials** with CMS/Content-Platform permission: env `VTEX_APP_KEY` /
   `VTEX_APP_TOKEN`, or a project `.env` with them (the script reads them itself —
   never paste tokens on the command line).
6. A **real registered user email** for the commit `author` (the CP rejects unknown
   authors). Pass `--author you@company.com` or set `CP_AUTHOR`.

## How to run

From the project root (prefer the project's own copy if present —
`scripts/cp-push-content.mjs` / `yarn cms:push` — otherwise use this skill's bundled copy):

```bash
# Preview the exact CP payloads — posts nothing
node <skill-dir>/scripts/cp-push-content.mjs --dry-run

# Upsert all content types to main (author = a real registered user email)
node <skill-dir>/scripts/cp-push-content.mjs --author you@company.com

# Only one content type
node <skill-dir>/scripts/cp-push-content.mjs --only home --author you@company.com

# Inspect / clean up
node <skill-dir>/scripts/cp-push-content.mjs --list                 # entries per content type
node <skill-dir>/scripts/cp-push-content.mjs --delete <entryId>     # remove a duplicate
```

Replace `<skill-dir>` with this skill's directory.

### ⚠️ MANDATORY pull-before-push — never clobber Admin edits

**A push commits the WHOLE entry** (all sections of that content type) from the local
`cms/content/<ct>.json`. If a user removed or edited sections in the CP Admin, a blind
push re-adds/overwrites them from the stale local file. So **before editing + pushing a
page whose content may have changed, reconcile local with live:**

```bash
# 1) See what actually differs (section list + per-section data, order-insensitive)
node <skill-dir>/scripts/cp-push-content.mjs --branch <name> --only home --diff
# 2) Pull the live branch content into the local file (decodes the CP wire format,
#    incl. the Admin's switch/$position shape, back to the flat {name,data} format)
node <skill-dir>/scripts/cp-push-content.mjs --branch <name> --only home --pull
```

Then make ONLY the section change you intend on top of the pulled file, and push. That
way the commit = live + your one change — nothing else is clobbered. This is how you
"push only the section you're changing" even though the API commits the whole entry.
(`--pull` without `--only` pulls home + global header/footer/sections + plp/pdp/search.)

**Also: a content push is only needed when CONTENT changed.** A pure component/SCSS change
(e.g. making a section's cards fit one line) ships via a **code** deploy (git → WebOps),
NOT a content push — don't push content for a code-only change.

### ⚠️ MANDATORY pre-push check — confirm WHICH page, update vs create

**Before every real (non-dry-run) push, you MUST establish whether the push will
UPDATE an existing entry or CREATE a new one, name the exact target page, and get the
user's explicit "yes".** Never let the script silently create a new entry — a stray/
duplicate entry is dangerous (duplicate slug-based entries cause the runtime error
`Multiple content defined on the cp for content type …` and crash the page). Steps:

1. **List existing entries for the target content type** (scope `--list` with `--only`):
    ```bash
    node <skill-dir>/scripts/cp-push-content.mjs --list --only plp
    ```
    `--list` covers singletons by default; for slug-based types (`plp`, `pdp`,
    `landingPage`) you MUST pass `--only <type>` to see them.
2. **Decide update vs create and tell the user.** If exactly one entry exists and it's
   the intended page → this is an **UPDATE** (state its `id`, `name`, `slug`). If none
   matches → it's a **CREATE** (say so, and why none matched). If more than one matches →
   stop and reconcile (`--delete` the extras) before pushing.
3. **State the target and wait for an explicit yes** (this is part of golden-rule #13).
   Name the page (e.g. _"UPDATE entry `2de…` — 'Departamento' PLP"_) — don't just say
   "pushing plp".

> **Slug-mismatch foot-gun (caused a real duplicate, 2026-06-25):** the script keys
> slug-based types by `docSlug = doc.slug || (hasSeo ? '/' : undefined)`. A real PLP
> entry authored in the Admin often has an **empty** slug (`""`), which does NOT equal
> the computed `/`, so auto-matching fails and the script **creates a duplicate** instead
> of updating. When `--list` shows the single real entry but the push says
> `✚ not found → creating new entry`, do NOT proceed — target the real entry explicitly
> with **`--entry <entryId>`** (forces an update of that exact entry id).

### Flags

| Flag                             | Effect                                                                                                                                                                                                                                         |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--dry-run`                      | Print the CP commit payloads, post nothing.                                                                                                                                                                                                    |
| `--author <email>`               | Commit author — **required**, must be a registered user email.                                                                                                                                                                                 |
| `--only a,b`                     | Only these `contentType`s (e.g. `home,globalHeaderSections`).                                                                                                                                                                                  |
| `--entry <entryId>`              | Force-update this exact entry id (skips slug matching). Use when a real entry has a non-matching slug and the script would otherwise create a duplicate — see the MANDATORY pre-push check above.                                              |
| `--branch <name>`                | Target branch (default `main`).                                                                                                                                                                                                                |
| `--list`                         | List existing entries (id, name, slug) per content type.                                                                                                                                                                                       |
| `--pull`                         | Fetch live branch content → decode → overwrite local `cms/content/<ct>.json`. Run BEFORE editing so a push can't clobber Admin edits. Honors `--only`; `--dry-run` prints section names only.                                                  |
| `--diff`                         | Show section-level differences (only in live / only in local / data differs) between local `cms/content/<ct>.json` and the live branch. Order-insensitive; ignores empty vs missing.                                                           |
| `--delete <entryId>`             | Delete one entry (for removing duplicates).                                                                                                                                                                                                    |
| `--no-fntype` / `--plain-arrays` | Encode arrays as **plain arrays** instead of the default `{$fnType:"array",values:{}}` wire shape. ⚠️ Do NOT use for real pushes — plain arrays render on the storefront but crash the CMS Admin form (see warning below). For debugging only. |

## Registering the schema (store-agnostic)

A content commit validates against the **registered schema**, so a brand-new component
key (a custom section) must be in the registry **before** you push content that uses it —
otherwise the CP silently strips the unknown section and the page renders empty / the
Admin form fails to open. **Schema first, then content.**

The schema is identified by `$id = <account>.<storeId>` — **derive both from the project,
never hardcode them, and never accept the CLI's default store-ID** (`vtex content
upload-schema` defaults the store-ID prompt to the literal `faststore`, which is almost
always the wrong namespace — nothing reads `<account>.faststore`):

- **storeId** = `contentSource.project` (else `api.storeId`) in `discovery.config.js` — on
  stores where the account and CP project differ (e.g. account `acmeapp`, project
  `acmeweb`) it MUST be the CP **project**; `upload-schema.py` uses exactly this.
- **account** = `VTEX_ACCOUNT` env, else the logged `vtex whoami` account, else storeId
- **version** = latest published in the registry + a minor bump (the CLI auto-suggests it)

Run the bundled helper to print the exact, derived answers for any store (read-only):

```bash
node <skill-dir>/scripts/schema-target.mjs
# → schema id namespace : <account>.<storeId>
#   answer store-ID with: <storeId>      ← NOT "faststore"
#   next version to use : <latest+minor> (or accept the CLI suggestion)
```

Then register (generate locally — always safe — then upload, which is gated by the
golden-rule confirmation + `vtex whoami` check):

> **⚠️ The `-l node_modules/@faststore/core/cms/faststore/schema.json` flag is MANDATORY.**
> Without it, `generate-schema` emits a `$base`-reference stub containing ONLY the store's
> custom components — it silently drops all 11 native content-types and ~20 native
> components. Uploading that stub registers an incomplete schema and the CMS Admin crashes
> for the whole store with `Schema not found for content type` + `t.getSortedValues is not
a function` (every page unmanageable). A complete schema has **~43 components and 11
> content-types**. `flatten-custom-components.mjs` now hard-fails (exit 1) if the schema is
> missing content-types / native components — always run it before upload. (Incident 2026-06-25.)

**Use the bundled pexpect drivers — do NOT hand-drive the raw `vtex content …` commands.**
Both `generate-schema` and `upload-schema` block on `inquirer` prompts that redraw
character-by-character, so a piped `y` / loose `expect` silently takes the _default_ (No)
and the operation fails. `gen-schema.py` and `upload-schema.py` drive them correctly
(right flags, wait-for-EOF, store-ID from `discovery.config.js`). Run from the repo root:

```bash
# 1. GENERATE — local file, no network, safe to auto-run. Wraps
#    `vtex content generate-schema --full -l <core base> -o cms/faststore/schema.json`
#    (BOTH flags are baked in: -l = core base per the warning above; --full = complete
#    schema, not the CLI's DELTA default that drops every custom component).
python3 <skill-dir>/scripts/gen-schema.py

# 2. FLATTEN — ⚠️ MANDATORY after EVERY generate (`generate-schema` re-wraps every
#    component each run). Idempotent, local-only, HARD-FAILS (exit 1) unless the schema
#    is complete AND flattened; prints "SAFE TO UPLOAD" when it is. It is the upload gate.
node <skill-dir>/scripts/flatten-custom-components.mjs

# 3. UPLOAD — live CMS write ⇒ golden-rule-#13 gate (explicit user "yes" + `vtex whoami`
#    must match the store). Answers store-ID with discovery `contentSource.project` (NOT
#    the CLI's `faststore` default), accepts the minor bump, keeps the local file. ONLY run
#    after step 2 printed "SAFE TO UPLOAD". Chain so it can't run on an un-flattened schema:
node <skill-dir>/scripts/flatten-custom-components.mjs && python3 <skill-dir>/scripts/upload-schema.py
# (override the store-ID only if needed: python3 <skill-dir>/scripts/upload-schema.py <storeId>)
```

> Prerequisite for the Python drivers: `pip3 install pexpect` and a valid `vtex login`.
> The raw-CLI equivalents + the manual `inquirer` prompt order are documented below for
> reference / debugging, but the drivers are the supported path.

> **Why step 2 exists:** `generate-schema` drops each `cms_component__*.jsonc` into
> `components[Key]` **verbatim** — keeping the authoring wrapper
> `{ name, $componentKey, $componentTitle, requiredScopes, schema:{…} }` instead of the
> flattened JSON-Schema shape native components use (`{ $extends:["#/$defs/base-component"],
$componentKey, title, type, required, properties }`). The storefront runtime tolerates
> the raw shape (it only reads `sections`), but the **CMS Admin** crashes with
> `TypeError: t.getSortedValues is not a function` / "Schema not found for content type" —
> a full client-side exception on the content-platform app. `flatten-custom-components.mjs`
> normalizes them. (Incident 2026-06-19.)
>
> **Second incident (2026-06-30) — the reason step 2 is now a hard gate:** on a _later_
> regenerate (adding one section), the flatten step was **skipped** and the wrapper-shaped
> schema was uploaded straight (`@1.4.0`). The Admin didn't crash outright this time — it
> showed **NO editable property fields for ANY content type** (every section form blank
> across home / landingPage / plp…), because the form renderer needs the flattened shape.
> **Symptom to recognize:** _"content is not showing props to edit"_ / blank section forms.
> **Recovery:** re-run `flatten-custom-components.mjs` (must print `wrapper: 0` / SAFE TO
> UPLOAD), upload a **NEW version** (the Admin serves the latest published), and commit the
> flattened `schema.json` (a pre-flatten commit regresses the repo). One-liner to verify any
> `schema.json` before upload:
> `node -e "const c=require('./cms/faststore/schema.json').components;const w=Object.keys(c).filter(k=>c[k].schema);process.exit(w.length?(console.error('❌ '+w.length+' un-flattened — DO NOT upload'),1):(console.log('✅ flattened'),0))"`

### Both schema commands are interactive — the exact prompt flow

> **You normally do NOT need this section — `gen-schema.py` / `upload-schema.py` (above)
> handle these prompts for you.** It documents the underlying prompt order for debugging,
> or for driving the raw CLI by hand if the Python drivers are unavailable.

Both CLI steps block on `inquirer` prompts (no non-interactive flags exist for the store-ID
or version). Plan for them:

- **`generate-schema`** asks **`Are you sure? (y/N)`** before overwriting `schema.json` —
  it hangs forever unanswered. This is a **local file write, no network**, so it's safe to
  auto-confirm.
- **`upload-schema`** asks, in this exact order:
    1. **`What's the store ID you want to associate to this schema? (faststore)`** → type the
       real `<storeId>` derived from the project (see `schema-target.mjs`, which prints
       it). **Never accept the `faststore` default** —
       nothing reads `<account>.faststore`.
    2. **`Schema version to publish … (X.Y.Z)`** → accept the suggested minor bump (Enter).
    3. **`Are you sure you want to upload this schema to <ns>@<ver>? (y/N)`** → `y` (this is
       the network write — gated by the golden-rule confirmation + `vtex whoami` check).
    4. **`The local file … can be safely deleted … Delete it? (Y/n)`** → **`n`** (keep the
       repo copy).

> **`expect` gotcha (cost a wasted upload):** drive these with **sequential `expect`
> statements, NOT a single `expect { … } exp_continue` loop.** `inquirer` redraws each
> prompt character-by-character, so a loose `-re "version"` / `-re "sure"` pattern matches
> the **redraw** and fires a **second `send "\r"`**, which lands on the _next_ prompt as
> Enter = the default. On the confirm prompt the default is **No → `Schema upload
canceled.`** Match each prompt once, in order:
>
> ```tcl
> set timeout 90
> spawn vtex content upload-schema cms/faststore/schema.json
> expect "store ID you want to associate"; send -- "<storeId>\r"
> expect "Schema version to publish";      send -- "\r"
> expect "Are you sure you want to upload"; send -- "y\r"
> expect "Delete it?";                      send -- "n\r"
> expect eof
> ```
>
> Confirm success out-of-band, not from the captured TTY (inquirer's redraws are noisy):
> re-run `scripts/schema-target.mjs` and check **`latest published`** bumped to the new
> version, and that the namespace is `<account>.<storeId>` (not `…faststore`). (Incident
> 2026-06-21.)

Only after the schema is registered, push content with the script below.

## Idempotency — never recreates an existing page

Before committing, the script looks up the existing entry and **updates** it instead of
creating a duplicate:

- **Singletons** (`home`, `globalHeaderSections`, `globalFooterSections`,
  `globalSections`, `search` — `$singleton: true` in the schema): matches the single
  existing entry of that content type.
- **Slug-based** (`landingPage`, `plp`, `pdp`): matches the entry whose `slug` equals the
  doc's slug.

If **more than one** entry already matches (pre-existing duplicates), it **warns and
skips** that content type — clean up with `--delete <entryId>` or in the Admin first.
This prevents the runtime error `Multiple content defined on the cp for content type …`.

## The CP write contract (hard-won; keep these exact)

These were reverse-engineered from the Admin's network calls and the `@vtex/client-cp`
parser. If a commit fails, check these first:

- **Auth header:** send **`Authorization: Bearer <token>`** (the app-token-exchanged
  VtexId token). The cookie alone returns `BAD_REQUEST: Authorization header is missing
or malformed`.
- **`author`:** a **real registered user email**. An unknown/placeholder email →
  `VALIDATION_ERROR`.
- **`sections` (and EVERY array, at any nesting depth):** must be wrapped as
  **`{ "$fnType": "array", "values": { "0": …, "1": … } }`** — the exact wire shape the
  CMS Admin authors and re-reads. This is the script's **default** (`--fntype` logic is on
  unless `--no-fntype`). Each section item is `{ "$componentKey": "<ComponentName>", ...props }`
  (discriminator `$componentKey`, read by the client-cp parser).
  ⚠️ **Do NOT push plain arrays.** The storefront tolerates them (it only reads `sections`),
  so the live site looks fine — but the CMS Admin form renderer calls `.getSortedValues()`
  on the array wrapper and a plain array lacks that method → `TypeError: t.getSortedValues
is not a function` + a client-side exception that crashes the **entire** form for **every**
  content type (the offending section sits in each type's allow-list). Verify a push in the
  Admin form, not just on the storefront. (Incident 2026-06-25.)
- **Home/landingPage `seo`:** requires `slug`, `title`, `description`, and
  `organization.{name,url}` with **valid** values — an empty string on a `format:uri`
  field (like `organization.url`) fails validation.
- **Endpoint:** `POST https://{account}.myvtex.com/api/content-platform/manage/{account}/{store}/branches/{branch}/commits`
  with `{ author, contentTypeId, message, entryName, identifierKeys, data, entryId? }`.
  Include `entryId` to update an existing entry.

## Content file format

Reuses the legacy `cms/content/<contentType>.json` shape (the script translates it):

```json
{
	"contentType": "home",
	"name": "Home",
	"sections": [
		{ "name": "Hero", "data": { "title": "New Collection", "image": { "src": "…", "alt": "…" } } },
		{ "name": "ProductShelf", "data": { "title": "Most Wanted", "numberOfItems": 5, "sort": "score_desc" } }
	]
}
```

- `name` of each section must match a component **`$componentKey`** in the registered
  schema (the native section name: `Hero`, `Navbar`, `Footer`, `ProductShelf`, …).
- `data` is the section's props — exactly the shape the component reads. Required props
  and enum values must satisfy the schema (e.g. `Hero` requires `title`; `variant` ∈
  `["primary","secondary"]`).
- For `home`/`landingPage`, the script injects a minimal valid `seo`; override per-doc by
  adding a top-level `"slug"` (slug-based pages) or extending the script's `defaultSeo`.

## Important: this API is UNOFFICIAL

The Control Plane `manage` API is **not** in VTEX's public OpenAPI catalog — it's the
internal API the CMS Admin uses, captured from network traffic. It works today but may
change without notice. The officially supported path is authoring content in the Admin.
The official `@vtex/cli-plugin-content` covers **schema**, not content.

## Troubleshooting

- **`BAD_REQUEST: Authorization header is missing or malformed`** — the `Authorization:
Bearer` header isn't being sent (or token invalid). Re-check auth.
- **`VALIDATION_ERROR` / "Data is not valid"** — a field violates the schema: invalid
  `author` email, an enum/type mismatch in a section prop, or empty `organization.url`.
  Run `--dry-run` and compare the section data against the component schema.
- **`BRANCH_NOT_FOUND: main`** — the `main` branch doesn't exist; create it in the Admin.
- **`SCHEMA_NOT_FOUND: <account>.<store>`** — schema not registered; run
  `vtex content upload-schema` with a schema whose `$id` is `<account>.<store>`.
- **`Multiple content defined on the cp for content type …`** (runtime 500) — duplicate
  entries; `--list` then `--delete` the extras (keep one).
- **CMS Admin shows NO editable fields / "content not showing props to edit" (blank section
  forms across every content type)** — the uploaded schema is **un-flattened** (components in
  the `{…, schema:{…} }` wrapper shape instead of `{ $extends, properties }`). The `flatten`
  step was skipped before `upload-schema`. Fix: `node <skill-dir>/scripts/flatten-custom-components.mjs`
  (must print `wrapper: 0` / SAFE TO UPLOAD) → upload a **new version** → commit the flattened
  `schema.json`. (Incident 2026-06-30 — see the schema-registration section.)
- **`Missing VTEX_APP_KEY / VTEX_APP_TOKEN`** — set them in env or project `.env`.
