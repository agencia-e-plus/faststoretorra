#!/usr/bin/env node
/**
 * Push local content to the VTEX **new CMS (Content Platform / CP)** by committing
 * entries to a CP branch — no manual authoring in the Admin. Defaults to `main`;
 * pass `--branch <name>` to target a homolog/feature branch.
 *
 * ⚠️ UNOFFICIAL: this uses the CP Control Plane "manage" API
 *   POST /api/content-platform/manage/{account}/{store}/branches/{branchId}/commits
 * which the Admin UI uses internally. It is NOT in VTEX's public OpenAPI catalog and
 * may change without notice. The official supported path is authoring in the Admin.
 *
 * BRANCH NAME vs ID: `main`'s id IS the string "main", but a custom branch (e.g.
 * "homolog") has a UUID id — commits/entries/deletes all key off that UUID, not the
 * name. So we resolve the branch NAME → id via `GET …/branches` before any call.
 * Branches are created in the CP Admin → Branches page, NOT from here: if the name
 * doesn't resolve, we STOP with a clear message (we never create branches).
 *
 * Auth: VTEX app-token (VTEX_APP_KEY / VTEX_APP_TOKEN from env or project .env),
 * exchanged for a VtexIdclientAutCookie — same flow as the legacy content-push.
 *
 * Idempotent: before committing it looks up the existing entry ON THAT BRANCH
 * (singletons by content type; slug-based types by slug) and UPDATES it instead of
 * creating a duplicate. If duplicates already exist it warns and skips.
 *
 * Usage (from project root):
 *   node scripts/cp-push-content.mjs --dry-run                       # preview, post nothing
 *   node scripts/cp-push-content.mjs --author you@company.com        # upsert all to main
 *   node scripts/cp-push-content.mjs --only home --author you@co.com # one content type
 *   node scripts/cp-push-content.mjs --list                          # list entries (on --branch)
 *   node scripts/cp-push-content.mjs --delete <entryId>              # remove a duplicate
 *   node scripts/cp-push-content.mjs --branch <name>                 # target branch (default: main)
 *   node scripts/cp-push-content.mjs --branch homolog --preview-links # print production preview URLs
 */

import fs from 'node:fs'
import path from 'node:path'

const CWD = process.cwd()
const args = process.argv.slice(2)
const has = (f) => args.includes(f)
const val = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d }

// ── Fail-closed CLI guard ─────────────────────────────────────────────────────
// This script has NO `--help` and used to IGNORE unknown flags, so a stray/typo'd
// flag with no `--only` silently ran a FULL push of every cms/content file to CP main
// (2026-07-29 incident: `--help` mass-overwrote live main — dup landingPages + wiped
// globalSections regionalization). Two guards below make that impossible:
//   1. Reject any unrecognized `--flag` (fail-closed) — no more silently-ignored typos.
//   2. Refuse a scope-less WRITE push: the multi-file push path requires an explicit
//      `--only <ct>` or `--entry <id>` (or the explicit opt-in `--all`). Read-only modes
//      (--list/--diff/--pull/--preview-links/--delete) and --dry-run are exempt.
{
  const VALUE_FLAGS = ['--only', '--entry', '--branch', '--author', '--delete', '--marker', '--locale', '--preview-host', '--slug']
  const BOOL_FLAGS = ['--list', '--diff', '--pull', '--preview-links', '--dry-run', '--all', '--no-sections', '--no-fntype', '--plain-arrays']
  const KNOWN = new Set([...VALUE_FLAGS, ...BOOL_FLAGS])
  // A token is a "flag" if it starts with `--`; the token right after a value-flag is
  // that flag's VALUE (not itself a flag), so skip it.
  const unknown = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (VALUE_FLAGS.includes(a)) { i++; continue }
    if (a.startsWith('--') && !KNOWN.has(a)) unknown.push(a)
  }
  if (unknown.length) {
    console.error(`❌ Unrecognized flag(s): ${unknown.join(', ')}`)
    console.error(`   There is NO --help. Recognized: ${[...KNOWN].sort().join(' ')}`)
    console.error(`   Read the script header for usage. Refusing to run (fail-closed).`)
    process.exit(2)
  }
  const READ_ONLY = has('--list') || has('--diff') || has('--pull') || has('--preview-links') || has('--delete')
  const scoped = !!(val('--only', '') || val('--entry', ''))
  if (!READ_ONLY && !has('--dry-run') && !scoped && !has('--all')) {
    console.error('❌ Refusing a scope-less push. A bare push writes EVERY cms/content/*.json to CP')
    console.error('   (branch: ' + (val('--branch', 'main')) + ') and can mass-overwrite live content.')
    console.error('   Scope it: --only <contentType>  (or --entry <id> for one entry).')
    console.error('   Preview first (read-only): --dry-run  or  --diff --only <contentType>.')
    console.error('   Intentional full push (rare): pass --all explicitly.')
    process.exit(2)
  }
}

// Preload a few non-secret config keys from the project .env into process.env (only if
// not already set) so persisted values actually take effect: VTEX_ACCOUNT (fixes the
// discovery.config.js storeId mis-parse footgun) and CP_AUTHOR. The app key/token are
// still parsed separately in readEnvToken(). We deliberately do NOT default --branch from
// VTEX_CP_BRANCH — the branch must be passed explicitly so a run never silently retargets.
function preloadEnv() {
  try {
    const envPath = path.join(CWD, '.env')
    if (!fs.existsSync(envPath)) return
    for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
      const m = line.match(/^([^#=]+)=(.*)$/)
      if (!m) continue
      const k = m[1].trim(), v = m[2].trim()
      if (['VTEX_ACCOUNT', 'CP_AUTHOR'].includes(k) && !process.env[k] && v) process.env[k] = v
    }
  } catch {}
}
preloadEnv()

const DRY = has('--dry-run')
const NO_SECTIONS = has('--no-sections') // debug: commit with empty sections to test the envelope
const BRANCH = val('--branch', 'main')
const ONLY = (val('--only', '') || '').split(',').map((s) => s.trim()).filter(Boolean)
// Optional single-doc isolation by slug. `--only <ct>` matches EVERY file of that
// content type (e.g. all 4 landingPage files); when combined with `--entry <id>` that
// would push every matched doc to the same forced entry. `--slug </foo>` narrows the
// docs list to the one file whose declared top-level `slug` matches — so `--only
// landingPage --slug /bonifiq-lp --entry <id>` updates exactly one landing page, no
// duplicates. Matches the top-level `slug` only (the canonical identifier every real
// content file declares) — not `seo.slug` — so a stray file that shares an seo.slug
// but lacks its own top-level slug is not accidentally swept in.
const SLUG = val('--slug', '')
const CONTENT_DIR = path.join(CWD, 'cms', 'content')

// ── Account / store from discovery.config.js ────────────────────────────────
function readDiscovery() {
  const p = path.join(CWD, 'discovery.config.js')
  const src = fs.readFileSync(p, 'utf-8')
  const storeId = (src.match(/storeId:\s*[^|]*\|\|\s*['"]([^'"]+)['"]/) || src.match(/storeId:\s*['"]([^'"]+)['"]/) || [])[1]
  const project = (src.match(/contentSource:\s*{[^}]*project:\s*['"]([^'"]+)['"]/s) || [])[1]
  return { account: process.env.VTEX_ACCOUNT || storeId, store: project || storeId }
}
const { account, store } = readDiscovery()
const HOST = `https://${account}.myvtex.com`
const AUTHOR = val('--author', process.env.CP_AUTHOR || 'content-bot@faststore')

// Content-type metadata from the registered schema: which are singletons (one entry
// per store) vs slug-identified (one entry per slug), and whether they carry seo.
function loadContentTypeMeta() {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(CWD, 'cms', 'faststore', 'schema.json'), 'utf-8'))
    const meta = {}
    for (const [k, v] of Object.entries(s['content-types'] || {})) {
      meta[k] = {
        singleton: !!v.$singleton,
        identifierKeys: v.identifierKeys || [],
        hasSeo: !!(v.properties && v.properties.seo),
      }
    }
    return meta
  } catch { return {} }
}
const CT_META = loadContentTypeMeta()
const docSlug = (doc) => doc.slug || (CT_META[doc.contentType]?.hasSeo ? '/' : undefined)

// ── Auth (app-token → VtexIdclientAutCookie) ────────────────────────────────
function readEnvToken() {
  let appKey = process.env.VTEX_APP_KEY
  let appToken = process.env.VTEX_APP_TOKEN
  if (!appKey || !appToken) {
    const envPath = path.join(CWD, '.env')
    if (fs.existsSync(envPath)) {
      for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
        const m = line.match(/^([^#=]+)=(.*)$/)
        if (!m) continue
        const k = m[1].trim(), v = m[2].trim()
        if (k === 'VTEX_APP_KEY') appKey = appKey || v
        if (k === 'VTEX_APP_TOKEN') appToken = appToken || v
      }
    }
  }
  if (!appKey || !appToken) throw new Error('Missing VTEX_APP_KEY / VTEX_APP_TOKEN (env or .env).')
  return { appKey, appToken }
}

async function authenticate() {
  const { appKey, appToken } = readEnvToken()
  const resp = await fetch(`https://vtexid.vtex.com.br/api/vtexid/apptoken/login?an=${account}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appkey: appKey, apptoken: appToken }),
  })
  const data = await resp.json()
  if (data.authStatus !== 'Success' || !data.token) throw new Error(`Auth failed: ${data.authStatus || 'unknown'}`)
  return data.token
}

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  VtexIdclientAutCookie: token,
  Cookie: `VtexIdclientAutCookie=${token}`,
})

// ── Branch name → id resolution ─────────────────────────────────────────────
// `main`'s id is literally "main"; every other branch has a UUID. Resolve once and
// memoize. We do NOT create branches — that happens in the CP Admin → Branches page.
let BRANCH_ID = BRANCH === 'main' ? 'main' : null
async function resolveBranchId(token) {
  if (BRANCH_ID) return BRANCH_ID
  const url = `${HOST}/api/content-platform/manage/${account}/${store}/branches`
  const resp = await fetch(url, { headers: authHeaders(token) })
  let branches = []
  try { branches = JSON.parse(await resp.text()) } catch {}
  if (!Array.isArray(branches)) branches = []
  const match = branches.find((b) => b.name === BRANCH || b.id === BRANCH)
  if (!match) {
    const names = branches.map((b) => b.name).filter(Boolean).join(', ') || '(none)'
    throw new Error(
      `Branch "${BRANCH}" not found on CP store ${store}. ` +
      `Create it in the CP Admin → Branches page first (we don't create branches from the repo). ` +
      `Existing branches: ${names}`
    )
  }
  BRANCH_ID = match.id
  console.log(`🌿 Branch "${BRANCH}" → id ${BRANCH_ID}`)
  return BRANCH_ID
}

// ── CP serialization ────────────────────────────────────────────────────────
// Arrays MUST be wrapped as {$fnType:"array", values:{"0":…,"1":…}} — the exact wire
// shape the CMS Admin authors and re-reads. The STOREFRONT tolerates plain arrays (it
// only reads `sections`), so a plain-array push looks fine on the live site — but the
// **CMS Admin form renderer calls `.getSortedValues()` on the array wrapper**, and a
// plain JS array doesn't have that method → `TypeError: t.getSortedValues is not a
// function` + "client-side exception", crashing the ENTIRE form (every content type,
// because the broken section sits in each one's allow-list). So $fnType encoding is the
// DEFAULT here. Opt out only to reproduce the legacy plain-array behavior. (Incident
// 2026-06-25 — a plain-array push broke the department/plp form Admin-wide.)
const FNTYPE = !has('--no-fntype') && !has('--plain-arrays')
function cpEncode(value) {
  if (Array.isArray(value)) {
    const items = value.map((v) => cpEncode(v))
    if (!FNTYPE) return items
    const values = {}
    items.forEach((item, i) => { values[String(i)] = item })
    return { $fnType: 'array', values }
  }
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) out[k] = cpEncode(v)
    return out
  }
  return value
}

// A section item is discriminated by a component marker. The exact CP convention
// isn't documented; --marker lets us match a real published payload.
//   key (default, matches @vtex/client-cp parser) | title | both
const MARKER = val('--marker', 'key')
function toSection(section) {
  const props = cpEncode(section.data || {})
  if (MARKER === 'key') return { $componentKey: section.name, ...props }
  if (MARKER === 'title') return { $componentTitle: section.name, ...props }
  return { $componentKey: section.name, $componentTitle: section.name, ...props }
}

function defaultSeo(slug = '/', override = {}) {
  // Only required fields with valid values: seo requires [slug,title,description];
  // organization requires [name,url]. Empty strings on uri-formatted fields fail
  // validation, so omit optional empties. A per-doc `seo` (from the content file)
  // is merged on top so pages can set their own title/description from code.
  const { organization: orgOverride, ...rest } = override || {}
  return cpEncode({
    $componentTitle: 'SEO',
    slug,
    title: 'FastStore',
    titleTemplate: '%s | FastStore',
    description: 'A fast and performant store',
    ...rest,
    organization: {
      name: 'FastStore',
      url: `https://${account}.vtex.app`,
      ...(orgOverride || {}),
    },
  })
}

// Build the commit body for one local content file.
function buildCommit(doc, entryId) {
  const ct = doc.contentType
  const meta = CT_META[ct] || {}
  const items = NO_SECTIONS ? [] : (doc.sections || []).map(toSection)
  const sections = FNTYPE
    ? { $fnType: 'array', values: Object.fromEntries(items.map((s, i) => [String(i), s])) }
    : items

  // Content types declaring a `seo` field (home, landingPage, …) carry seo; the
  // global singletons only carry sections.
  const data = meta.hasSeo ? { seo: defaultSeo(docSlug(doc), doc.seo), sections } : { sections }
  const identifierKeys = meta.identifierKeys?.length ? meta.identifierKeys : (ct === 'home' ? ['slug'] : [])

  return {
    author: AUTHOR,
    contentTypeId: ct,
    message: `Push ${ct} from code`,
    entryName: doc.name || 'Default',
    identifierKeys,
    data,
    ...(entryId ? { entryId } : {}), // update existing entry instead of creating a duplicate
  }
}

// Find the entry this doc should update (if any), respecting singleton vs slug identity.
async function findExistingEntry(token, doc) {
  const meta = CT_META[doc.contentType] || {}
  const { status, body } = await listEntries(token, doc.contentType)
  let list = []
  if (status === 200) { try { const j = JSON.parse(body); list = j.entries || j || [] } catch {} }
  if (meta.singleton || meta.identifierKeys?.length === 0) {
    return { kind: 'singleton', candidates: list }
  }
  const slug = docSlug(doc)
  return { kind: 'slug', slug, candidates: list.filter((e) => (e.slug || '') === slug) }
}

async function commit(token, body) {
  const bid = await resolveBranchId(token)
  const url = `${HOST}/api/content-platform/manage/${account}/${store}/branches/${bid}/commits`
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(body),
  })
  const text = await resp.text()
  return { status: resp.status, text }
}

// List entries on the resolved branch via the branch-scoped endpoint (HAR-proven),
// then filter to the requested content type client-side. This returns exactly what
// already exists on THIS branch so we update those entries instead of duplicating.
async function listEntries(token, contentType) {
  const bid = await resolveBranchId(token)
  const url = `${HOST}/api/content-platform/manage/${account}/${store}/branches/${bid}/entries?stores=&contentTypes=&pageSize=50`
  const resp = await fetch(url, { headers: authHeaders(token) })
  const raw = await resp.text()
  let entries
  try { const j = JSON.parse(raw); entries = j.entries || j || [] } catch { return { status: resp.status, body: raw } }
  if (!Array.isArray(entries)) entries = []
  if (contentType) entries = entries.filter((e) => e.contentTypeId === contentType)
  return { status: resp.status, body: JSON.stringify({ entries, totalCount: entries.length }) }
}

async function deleteEntry(token, entryId) {
  const bid = await resolveBranchId(token)
  const candidates = [
    `${HOST}/api/content-platform/manage/${account}/${store}/branches/${bid}/entries/${entryId}`,
    `${HOST}/api/content-platform/manage/${account}/${store}/entries/${entryId}`,
    `${HOST}/api/content-platform/manage/${account}/entries/${entryId}`,
  ]
  const headers = authHeaders(token)
  for (const url of candidates) {
    const resp = await fetch(url, { method: 'DELETE', headers })
    const text = await resp.text()
    console.log(`  DELETE ${url.replace(HOST, '')} → ${resp.status} ${text.slice(0, 120)}`)
    if (resp.status >= 200 && resp.status < 300) return true
  }
  return false
}

// ── Decode CP wire format → plain JSON ──────────────────────────────────────
// Handles BOTH shapes: our cpEncode ({$fnType:'array', values:{'0':…}}) AND the
// CMS Admin's authoring format (arrays as {values:{'-1':{…,$position:0}}} and every
// leaf wrapped as {$fnType:'switch', defaultCase:…, varyByKeys:['locale']}). Used by
// --pull / --diff so a push never clobbers edits an author made in the Admin.
const DECODE_META = new Set([
  '$componentKey', '$componentTitle', '$fnType', 'varyByKeys',
  'configurationSourceType', 'cases', 'id', '$position', '$abstract', '$origin',
])
function cpDecode(node) {
  if (node === null || typeof node !== 'object') return node
  if (Array.isArray(node)) return node.map(cpDecode)
  if (node.$fnType === 'switch') return cpDecode(node.defaultCase)
  // arrays: an object carrying a `values` map (no section has a literal `values` prop)
  if (node.values && typeof node.values === 'object' && !Array.isArray(node.values)) {
    return Object.entries(node.values)
      .sort((a, b) => {
        const pa = a[1] && typeof a[1] === 'object' && '$position' in a[1] ? a[1].$position : Number(a[0])
        const pb = b[1] && typeof b[1] === 'object' && '$position' in b[1] ? b[1].$position : Number(b[0])
        return pa - pb
      })
      .map(([, v]) => cpDecode(v))
  }
  const out = {}
  for (const [k, v] of Object.entries(node)) {
    if (DECODE_META.has(k)) continue
    out[k] = cpDecode(v)
  }
  return out
}

async function resolveEntryId(token, contentType) {
  const { body } = await listEntries(token, contentType)
  try { return (JSON.parse(body).entries || [])[0]?.id } catch { return undefined }
}

// Order-insensitive canonical JSON (sorted keys) so --diff ignores key ordering and
// only flags real value differences. Also treats "" / null / undefined as equal.
function stableStringify(value) {
  const norm = (v) => {
    if (v === undefined || v === null || v === '') return null
    if (Array.isArray(v)) return v.map(norm)
    if (typeof v === 'object') {
      const out = {}
      for (const k of Object.keys(v).sort()) {
        const nv = norm(v[k])
        if (nv !== null && !(typeof nv === 'object' && !Array.isArray(nv) && Object.keys(nv).length === 0)) {
          out[k] = nv
        }
      }
      return out
    }
    return v
  }
  return JSON.stringify(norm(value))
}

// Fetch the live entry on the branch and decode it to the flat local shape.
async function getEntryData(token, contentType, entryId) {
  const bid = await resolveBranchId(token)
  const url = `${HOST}/api/content-platform/manage/${account}/${store}/${contentType}/entries/${entryId}/last-version?branchId=${bid}`
  const resp = await fetch(url, { headers: authHeaders(token) })
  let j
  try { j = JSON.parse(await resp.text()) } catch { return { status: resp.status, sections: [] } }
  const data = j.data || {}
  const rawSections = data.sections
    ? cpDecodeRawArray(data.sections)
    : []
  const sections = rawSections.map((s) => ({ name: s.$componentKey || s.name, data: cpDecode(s) }))
  const seo = data.seo ? cpDecode(data.seo) : undefined
  return { status: resp.status, entryName: j.entryName, sections, seo }
}

// Order an array-shaped node's items WITHOUT decoding them (so we can read $componentKey).
function cpDecodeRawArray(node) {
  if (!node || typeof node !== 'object') return []
  if (Array.isArray(node)) return node
  if (!node.values) return []
  return Object.entries(node.values)
    .sort((a, b) => {
      const pa = a[1] && typeof a[1] === 'object' && '$position' in a[1] ? a[1].$position : Number(a[0])
      const pb = b[1] && typeof b[1] === 'object' && '$position' in b[1] ? b[1].$position : Number(b[0])
      return pa - pb
    })
    .map(([, v]) => v)
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  // Pull live branch content → local cms/content/*.json (decoded). Run this BEFORE
  // editing/pushing so local reflects any Admin edits and a push won't clobber them.
  if (has('--pull')) {
    const token = await authenticate()
    await resolveBranchId(token)
    const cts = ONLY.length
      ? ONLY
      : ['home', 'globalHeaderSections', 'globalFooterSections', 'globalSections', 'plp', 'pdp', 'search']
    for (const ct of cts) {
      const entryId = await resolveEntryId(token, ct)
      if (!entryId) { console.log(`  ${ct}: no entry on branch — skipping`); continue }
      const { status, entryName, sections, seo } = await getEntryData(token, ct, entryId)
      if (status !== 200 || sections.length === 0) { console.log(`  ${ct}: [${status}] no sections`); continue }
      const doc = { contentType: ct, name: entryName || ct, sections }
      if (seo) doc.seo = seo
      if (DRY) {
        console.log(`  ${ct}: would write ${sections.length} sections → ${sections.map((s) => s.name).join(', ')}`)
      } else {
        fs.writeFileSync(path.join(CONTENT_DIR, `${ct}.json`), JSON.stringify(doc, null, 2) + '\n')
        console.log(`  ${ct}: pulled ${sections.length} sections → cms/content/${ct}.json`)
      }
    }
    return
  }

  // Show section-level differences between local cms/content/*.json and live branch.
  if (has('--diff')) {
    const token = await authenticate()
    await resolveBranchId(token)
    const cts = ONLY.length ? ONLY : ['home', 'globalHeaderSections', 'globalFooterSections']
    for (const ct of cts) {
      const entryId = await resolveEntryId(token, ct)
      const { sections: live } = entryId ? await getEntryData(token, ct, entryId) : { sections: [] }
      const p = path.join(CONTENT_DIR, `${ct}.json`)
      const local = fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, 'utf8')).sections || []) : []
      const liveKeys = live.map((s) => s.name), localKeys = local.map((s) => s.name)
      console.log(`\n━━━ ${ct} ━━━`)
      console.log('  LIVE :', liveKeys.join(', ') || '(none)')
      console.log('  LOCAL:', localKeys.join(', ') || '(none)')
      console.log('  only in LIVE :', liveKeys.filter((k) => !localKeys.includes(k)).join(', ') || '—')
      console.log('  only in LOCAL:', localKeys.filter((k) => !liveKeys.includes(k)).join(', ') || '—')
      const byLive = {}; live.forEach((s) => { if (!byLive[s.name]) byLive[s.name] = s })
      const byLocal = {}; local.forEach((s) => { if (!byLocal[s.name]) byLocal[s.name] = s })
      let anyDiff = false
      for (const k of liveKeys) {
        if (byLocal[k] && stableStringify(byLocal[k].data) !== stableStringify(byLive[k].data)) {
          console.log(`  ~ ${k}: data differs (local ≠ live)`)
          anyDiff = true
        }
      }
      if (!anyDiff && liveKeys.length === localKeys.length) console.log('  ✓ section data matches')
    }
    return
  }

  if (has('--delete')) {
    const id = val('--delete', '')
    const token = await authenticate()
    console.log(`Deleting entry ${id}…`)
    const ok = await deleteEntry(token, id)
    console.log(ok ? '✅ deleted' : '❌ no delete endpoint matched')
    return
  }
  if (has('--preview-links')) {
    const token = await authenticate()
    const bid = await resolveBranchId(token)
    const locale = val('--locale', 'pt-BR')
    // Host to point the preview links at. Default = production domain (main BUILD +
    // branch CONTENT). Pass the WebOps PR-preview domain to get branch CODE + branch
    // CONTENT together, e.g. --preview-host sfj-<hash>--<account>.preview.vtex.app
    const host = (val('--preview-host', '') || `${account}.vtex.app`).replace(/^https?:\/\//, '').replace(/\/$/, '')
    // The preview URL's `versionId` param is the CP BRANCH id (verified empirically) —
    // NOT a per-entry content version. documentId is the page entry's id on the branch.
    const cts = ONLY.length ? ONLY : ['home', 'plp', 'pdp', 'search']
    console.log(`\n🔗 Preview links (branch "${BRANCH}", versionId = branch id ${bid}) @ ${host}:`)
    console.log(`   ℹ️  Plain URLs serve PUBLISHED (data-plane / main) content — branch content shows`)
    console.log(`      ONLY via these /api/preview links (control-plane) until the branch is MERGED in`)
    console.log(`      the CP Admin. Use the WebOps PR-preview host for branch CODE + branch CONTENT.`)
    for (const ct of cts) {
      const { body } = await listEntries(token, ct)
      let entry
      try { entry = (JSON.parse(body).entries || [])[0] } catch {}
      if (!entry) { console.log(`  ${ct}: no entry on this branch`); continue }
      console.log(`  ${ct}: https://${host}/api/preview?contentType=${ct}&documentId=${entry.id}&versionId=${bid}&locale=${locale}`)
    }
    return
  }
  if (has('--list')) {
    const token = await authenticate()
    await resolveBranchId(token)
    for (const ct of (ONLY.length ? ONLY : ['home', 'globalHeaderSections', 'globalFooterSections'])) {
      const { status, body } = await listEntries(token, ct)
      console.log(`\n━━━ ${ct} [${status}] ━━━`)
      try {
        const j = JSON.parse(body)
        const list = j.entries || j
        console.log('count:', j.totalCount ?? (Array.isArray(list) ? list.length : '?'))
        for (const e of (Array.isArray(list) ? list : [])) console.log(`  id=${e.id} name=${e.name} slug=${e.slug ?? ''} updated=${e.updatedAt ?? ''}`)
      } catch { console.log(body.slice(0, 300)) }
    }
    return
  }

  console.log(`🏬 Account: ${account} | Store: ${store} | Branch: ${BRANCH}`)
  console.log(`📁 Content dir: ${CONTENT_DIR}${DRY ? '  (dry-run)' : ''}\n`)

  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.json'))
  const docs = files
    .map((f) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, f), 'utf-8')))
    .filter((d) => d.contentType && (ONLY.length === 0 || ONLY.includes(d.contentType)))
    .filter((d) => !SLUG || d.slug === SLUG)

  if (docs.length === 0) { console.log('No matching content files.'); return }

  let token = null
  // Authenticate when we'll write, OR when a dry-run targets a non-main branch (so we
  // still resolve + validate the branch name → UUID and surface a missing-branch error).
  const needAuth = !DRY || BRANCH !== 'main'
  if (needAuth) {
    if (!DRY && AUTHOR === 'content-bot@faststore') {
      throw new Error('Provide a real registered user email: --author <email> (or CP_AUTHOR env). The CP rejects unknown authors.')
    }
    console.log('🔐 Authenticating…'); token = await authenticate(); console.log('✅ Authenticated')
    await resolveBranchId(token) // logs the resolved id; throws a clear error if the branch is missing
    console.log('')
  }

  for (const doc of docs) {
    console.log(`━━━ ${doc.contentType} (${(doc.sections || []).map((s) => s.name).join(', ') || 'no sections'}) ━━━`)

    let entryId
    if (!DRY) {
      const forcedEntry = val('--entry', '')
      if (forcedEntry) {
        entryId = forcedEntry
        console.log(`  ↻ forced → updating entry ${entryId}`)
        const body = buildCommit(doc, entryId)
        const { status, text } = await commit(token, body)
        console.log(`  → POST commits: ${status}`)
        console.log(`  ${text.slice(0, 400)}\n`)
        continue
      }
      const found = await findExistingEntry(token, doc)
      if (found.candidates.length > 1) {
        const where = found.kind === 'slug' ? `slug "${found.slug}"` : 'this singleton'
        console.log(`  ⚠️  ${found.candidates.length} entries already match ${where} — clean up duplicates first (Admin or --delete). Skipping.\n`)
        continue
      }
      entryId = found.candidates[0]?.id
      console.log(entryId ? `  ↻ exists → updating entry ${entryId}` : '  ✚ not found → creating new entry')
    }

    const body = buildCommit(doc, entryId)
    if (DRY) {
      console.log(`  would POST → /manage/${account}/${store}/branches/${BRANCH_ID || BRANCH}/commits`)
      console.log(JSON.stringify(body, null, 2).slice(0, 1200))
      console.log('  … (dry-run, nothing posted)\n')
      continue
    }
    const { status, text } = await commit(token, body)
    console.log(`  → POST commits: ${status}`)
    console.log(`  ${text.slice(0, 400)}\n`)
  }
  console.log('🎉 Done')
}

main().catch((e) => { console.error('❌', e.message); process.exit(1) })
