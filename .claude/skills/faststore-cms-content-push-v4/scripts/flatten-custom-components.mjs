#!/usr/bin/env node
/**
 * flatten-custom-components.mjs — normalize custom-section component definitions in
 * cms/faststore/schema.json to the SAME flattened shape the native components use.
 *
 * WHY: `vtex content generate-schema` merges each `cms/faststore/components/
 * cms_component__*.jsonc` into `components[Key]` **verbatim** — it does NOT compile the
 * authoring wrapper `{ name, $componentKey, $componentTitle, requiredScopes, schema:{…} }`
 * into the flattened JSON-Schema shape that native components have
 * (`{ $extends:["#/$defs/base-component"], $componentKey, $componentTitle, title,
 * description, type, required, properties }`). The storefront runtime tolerates the raw
 * shape (it only reads `sections`), but the **CMS Admin form renderer does not** — it
 * crashes with `TypeError: t.getSortedValues is not a function` / "Schema not found for
 * content type" and the whole content-platform app throws a client-side exception. So
 * run this AFTER generate-schema and BEFORE upload-schema whenever the store has custom
 * sections. Idempotent: already-flattened components are left untouched.
 *
 * Usage:  node <skill-dir>/scripts/flatten-custom-components.mjs [path/to/schema.json]
 */
import fs from 'node:fs'
import path from 'node:path'

const file = process.argv[2] || path.join(process.cwd(), 'cms', 'faststore', 'schema.json')
const schema = JSON.parse(fs.readFileSync(file, 'utf-8'))
const comps = schema.components || {}

function flatten(key, c) {
  const s = c.schema || {}
  return {
    $abstract: c.$abstract ?? false,
    $componentKey: c.$componentKey || key,
    $componentTitle: c.$componentTitle || s.title || key,
    $extends: ['#/$defs/base-component'],
    deprecated: false,
    description: s.description ?? '',
    properties: s.properties ?? {},
    readOnly: false,
    required: s.required ?? [],
    title: s.title || c.$componentTitle || key,
    type: s.type || 'object',
    writeOnly: false,
  }
}

const fixed = []
for (const [key, c] of Object.entries(comps)) {
  // Raw authoring shape = has a `schema` wrapper and no top-level `properties`.
  if (c && typeof c === 'object' && 'schema' in c && !('properties' in c)) {
    comps[key] = flatten(key, c)
    fixed.push(key)
  }
}

fs.writeFileSync(file, JSON.stringify(schema, null, 2) + '\n')
console.log(
  fixed.length
    ? `Flattened ${fixed.length} custom component(s) to native shape: ${fixed.sort().join(', ')}`
    : 'No raw custom components found — schema already normalized.'
)

// ── Completeness guard ──────────────────────────────────────────────────────
// `vtex content generate-schema` run WITHOUT `-l node_modules/@faststore/core/cms/
// faststore/schema.json` silently drops ALL native content-types + native components,
// emitting a `$base`-reference stub with only the store's custom components. Uploading
// that stub registers an incomplete schema → the CMS Admin throws "Schema not found for
// content type" + `t.getSortedValues is not a function` and the whole content-platform
// app crashes (every page becomes unmanageable). Catch it HERE, before upload.
// (Incident 2026-06-25.)
const cts = schema['content-types'] || {}
const ctCount = Object.keys(cts).length
const compCount = Object.keys(comps).length
const problems = []
// Wrapper-shape guard (Incident 2026-06-30): `generate-schema` emits the overridden
// natives + all custom sections in the authoring WRAPPER shape (`{…, schema:{…} }`) and
// RE-WRAPS on every run. Uploading a wrapper-shaped schema registers fine but the CMS
// Admin form renderer shows NO editable prop fields for ANY content type (blank forms).
// After this script runs, EVERY component must be flattened (top-level `properties`,
// no `schema` wrapper). If any remain, flattening didn't happen — DO NOT upload.
const stillWrapped = Object.keys(comps).filter(
  (k) => comps[k] && typeof comps[k] === 'object' && 'schema' in comps[k] && !('properties' in comps[k])
)
if (stillWrapped.length) {
  problems.push(
    `${stillWrapped.length} component(s) are still in the un-flattened WRAPPER shape ` +
      `(${stillWrapped.slice(0, 6).join(', ')}${stillWrapped.length > 6 ? '…' : ''}). ` +
      'The CMS Admin will show NO editable fields. Re-run this flatten script; do not upload.'
  )
}
if (schema.$base) {
  problems.push(
    'schema has a top-level `$base` reference (core base was NOT inlined) — ' +
      'regenerate WITH `-l node_modules/@faststore/core/cms/faststore/schema.json`.'
  )
}
if (ctCount === 0) {
  problems.push(
    'schema has 0 content-types (expected the native set: home, pdp, plp, search, ' +
      'login, landingPage, globalSections, globalHeaderSections, globalFooterSections, ' +
      '404, 500). Almost always means `generate-schema` ran without the `-l` core base.'
  )
}
// Missing-native guard. This used to be a `compCount < 40` heuristic, calibrated when
// the store had 12 custom sections. It produced a FALSE ALARM once a store registered
// custom components under NATIVE keys (Footer, CartSidebar, ProductDetails,
// ProductGallery, CrossSellingShelf…): each shadow keeps the total flat while adding a
// section, so a perfectly complete schema drifted under the magic number. Compare
// against the core base directly instead — that is what the count was approximating,
// and it stays fail-closed without guessing.
const CORE_BASE = 'node_modules/@faststore/core/cms/faststore/schema.json'
let missingNative = []
try {
  const core = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), CORE_BASE), 'utf-8')
  )
  missingNative = Object.keys(core.components || {}).filter((k) => !(k in comps))
} catch {
  // Core base unreadable (different layout / not installed) — fall back to the old
  // heuristic rather than passing something we could not check.
  if (compCount < 40) {
    problems.push(
      `schema has only ${compCount} components and the core base at ${CORE_BASE} could ` +
        'not be read to verify which are missing. Regenerate WITH the `-l` core base.'
    )
  }
}
if (missingNative.length) {
  problems.push(
    `${missingNative.length} NATIVE component(s) are missing from the schema ` +
      `(${missingNative.slice(0, 8).join(', ')}${missingNative.length > 8 ? '…' : ''}). ` +
      'Regenerate WITH the `-l` core base.'
  )
}
if (problems.length) {
  console.error('\n❌ Schema completeness check FAILED — DO NOT upload this schema:')
  for (const p of problems) console.error('   • ' + p)
  console.error(
    '\nCanonical regenerate command (note the -l flag):\n' +
      '  vtex content generate-schema \\\n' +
      '    -l node_modules/@faststore/core/cms/faststore/schema.json \\\n' +
      '    -o cms/faststore/schema.json\n' +
      'then re-run this flatten script before upload-schema.'
  )
  process.exit(1)
}
console.log(`✅ Completeness check passed: ${ctCount} content-types, ${compCount} components.`)
console.log(
  `✅ Shape check passed: 0 wrapper-shaped components — schema is flattened and SAFE TO UPLOAD.`
)
