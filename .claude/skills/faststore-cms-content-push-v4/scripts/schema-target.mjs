#!/usr/bin/env node
/**
 * schema-target.mjs — print the STORE-AGNOSTIC, dynamically-derived answers for
 * `vtex content upload-schema`, so nothing is hardcoded per store.
 *
 * The schema registry id is `<account>.<storeId>`. Both are read from the project
 * (never typed by hand), and the next version is read from the live registry:
 *
 *   - storeId : `contentSource.project` (else `api.storeId`) in discovery.config.js
 *              — this is the value the upload-schema store-ID prompt wants; on stores
 *              where the CP project differs from the account (e.g. account
 *              `acmeapp`, project `acmeweb`) it MUST be the project.
 *   - account : the VTEX account — `VTEX_ACCOUNT` env, else the logged `vtex whoami`
 *               account, else falls back to storeId
 *   - version : latest published in the registry + a minor bump (best-effort GET;
 *               if it can't reach the registry, accept the CLI's own suggestion)
 *
 * WHY THIS EXISTS: `vtex content upload-schema` defaults the store-ID prompt to the
 * literal `faststore`, which is almost always WRONG. Uploading to `<account>.faststore`
 * creates a dead namespace nothing reads, so new components never register and the
 * Admin page form won't open. Always answer the store-ID prompt with the value this
 * script prints — derived from config, not the CLI default.
 *
 * Usage:  node <skill-dir>/scripts/schema-target.mjs
 * Read-only. Auth (for the version lookup) reuses VTEX_APP_KEY / VTEX_APP_TOKEN from
 * env or the project .env, exactly like cp-push-content.mjs — it never prints them.
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const CWD = process.cwd()

// ── Derive account / store from discovery.config.js (same logic as cp-push) ──
function readDiscovery() {
  const src = fs.readFileSync(path.join(CWD, 'discovery.config.js'), 'utf-8')
  const storeId = (src.match(/storeId:\s*[^|]*\|\|\s*['"]([^'"]+)['"]/) ||
    src.match(/storeId:\s*['"]([^'"]+)['"]/) || [])[1]
  const project = (src.match(/contentSource:\s*{[^}]*project:\s*['"]([^'"]+)['"]/s) || [])[1]
  const store = project || storeId
  let account = process.env.VTEX_ACCOUNT || ''
  if (!account) {
    try {
      const who = execSync('vtex whoami', { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] })
      account = (who.match(/Logged into\s+(\S+)/) || who.match(/into\s+(\S+)\s+as/) || [])[1] || ''
    } catch { /* not logged in — fall back below */ }
  }
  account = account || store
  return { account, store }
}

// ── Best-effort: read the latest published version from the live registry ────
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
  return appKey && appToken ? { appKey, appToken } : null
}

async function latestVersion(account, store) {
  const creds = readEnvToken()
  if (!creds) return null
  try {
    const auth = await fetch(`https://vtexid.vtex.com.br/api/vtexid/apptoken/login?an=${account}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appkey: creds.appKey, apptoken: creds.appToken }),
    }).then((r) => r.json())
    if (!auth?.token) return null
    // Read any content-type to learn the resolved schema version ($id ends with @x.y.z)
    const id = `${account}.${store}`
    for (const ct of ['home', 'plp', 'pdp', 'search']) {
      const r = await fetch(
        `https://${account}.myvtex.com/api/content-platform/schemas/${id}/content-types/${ct}`,
        { headers: { Authorization: `Bearer ${auth.token}` } }
      )
      if (!r.ok) continue
      const body = await r.json()
      const v = (JSON.stringify(body).match(/"\$id":"[^"@]+@(\d+\.\d+\.\d+)"/) || [])[1]
      if (v) return v
    }
  } catch { /* network/registry unreachable — degrade gracefully */ }
  return null
}

const bumpMinor = (v) => {
  const [a, b] = v.split('.').map(Number)
  return `${a}.${b + 1}.0`
}

const { account, store } = readDiscovery()
const latest = await latestVersion(account, store)

console.log('── upload-schema target (store-agnostic, derived from project) ──')
console.log(`  schema id namespace : ${account}.${store}`)
console.log(`  answer store-ID with: ${store}      ← NOT the CLI's "faststore" default`)
if (latest) {
  console.log(`  latest published    : ${latest}`)
  console.log(`  next version to use : ${bumpMinor(latest)}  (or accept the CLI suggestion)`)
} else {
  console.log('  latest published    : (registry not queried — accept the CLI\'s suggested next version)')
}
console.log('')
console.log(`Then: vtex content upload-schema cms/faststore/schema.json`)
console.log(`  → store ID: ${store}   → version: ${latest ? bumpMinor(latest) : '<accept suggestion>'}   → confirm after user OK`)
