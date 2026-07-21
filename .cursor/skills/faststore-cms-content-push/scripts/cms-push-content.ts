/**
 * Push / pull FastStore CMS content (cms/content/*.json) ↔ VTEX Headless CMS (v3 legacy).
 *
 * Auth: VTEX app key/token (VTEX_APP_KEY / VTEX_APP_TOKEN) — never the toolbelt session.
 * Run from a FastStore project root:
 *   node --import tsx <skill>/scripts/cms-push-content.ts [flags]
 *
 * Flags:
 *   --pull                Export live CMS documents → cms/content/*.json (read-only; no publish).
 *   --diff-only           Show what would change; apply nothing.
 *   --force               JSON is source of truth — overwrite props of ALL sections
 *                         (needed to update existing sections; default only adds new ones).
 *   --only a,b            Only process these contentTypes (e.g. --only home,globalSections).
 *   --account <name>      VTEX account (else VTEX_ACCOUNT / NEXT_PUBLIC_STORE_ID / discovery.config storeId).
 *   --builder <id>        CMS builder id (default: faststore).
 *   --content-dir <path>  Content dir (default: <cwd>/cms/content).
 */
import fs from 'fs';
import path from 'path';

const CWD = process.cwd();

// ── Arg parsing ─────────────────────────────────────────────
const argv = process.argv.slice(2);
const isPull = argv.includes('--pull');
const isDiffOnly = argv.includes('--diff-only');
const isForce = argv.includes('--force');

function flagValue(name: string): string | null {
	const idx = argv.indexOf(`--${name}`);
	if (idx >= 0 && argv[idx + 1]) return argv[idx + 1];
	const inline = argv.find((a) => a.startsWith(`--${name}=`));
	if (inline) return inline.slice(`--${name}=`.length);
	return null;
}

const onlyArg = (() => {
	const v = flagValue('only');
	return v ? v.split(',').map((s) => s.trim()) : null;
})();

// ── Account resolution ──────────────────────────────────────
function resolveAccount(): string {
	const fromFlag = flagValue('account');
	if (fromFlag) return fromFlag;
	if (process.env.VTEX_ACCOUNT) return process.env.VTEX_ACCOUNT;
	if (process.env.NEXT_PUBLIC_STORE_ID) return process.env.NEXT_PUBLIC_STORE_ID;

	// Fall back to discovery.config.js → api.storeId default literal.
	const configPath = path.join(CWD, 'discovery.config.js');
	if (fs.existsSync(configPath)) {
		const raw = fs.readFileSync(configPath, 'utf-8');
		// storeId: process.env.NEXT_PUBLIC_STORE_ID || 'eplusfaststore'
		const match = raw.match(/storeId\s*:[^'"`]*['"`]([^'"`]+)['"`]/);
		if (match) return match[1];
	}

	throw new Error(
		'Could not resolve the VTEX account. Pass --account <name>, set VTEX_ACCOUNT, or run from a project with discovery.config.js (api.storeId).',
	);
}

const ACCOUNT = resolveAccount();
const BUILDER_ID = flagValue('builder') ?? 'faststore';
const CONTENT_DIR = flagValue('content-dir') ?? path.join(CWD, 'cms', 'content');

const GQL_URL = `https://${ACCOUNT}.myvtex.com/_v/private/graphql/v1?workspace=master&maxAge=long&appsEtag=remove&domain=admin&locale=pt-BR`;
const CMS_READ_URL = `https://${ACCOUNT}.myvtex.com/_v/cms/api/${BUILDER_ID}`;
const AUTH_URL = `https://vtexid.vtex.com.br/api/vtexid/apptoken/login?an=${ACCOUNT}`;

// Persisted-query SHA-256 hashes for the two admin CMS GraphQL operations
// (read a document's current version+sections, and publish sections).
//
// These are NOT account-specific: the hash is derived from the query text the
// `vtex.admin-cms` app ships, so the same values work for every VTEX account on
// the same CMS app version. They only change when VTEX releases a new admin CMS
// (symptom: publishing fails with "PersistedQueryNotFound").
//
// They are versioned constants, not secrets — hence the default lives here, with
// an optional env override as an escape hatch for when VTEX bumps the app before
// this skill is updated. To capture fresh values: open the CMS admin, DevTools →
// Network → filter "graphql", then read `extensions.persistedQuery.sha256Hash`
// from the `initializationDataAndContent` request (fired when a content document
// loads) and the `PublishByReleases` request (fired when you publish/save).
const HASHES = {
	initializationDataAndContent:
		process.env.VTEX_CMS_HASH_INIT || '74571e356cee55a4084ebaf9335a59e1d700c0f25de4b556820fd2959448765f',
	publishByReleases:
		process.env.VTEX_CMS_HASH_PUBLISH || '71b61575b97541db1619d22546a0817b6b659c4fb1f35bbb2dcab111c9b23405',
};

// ── Types ───────────────────────────────────────────────────
interface CMSSection {
	name: string;
	data: Record<string, unknown>;
}

interface ContentDefinition {
	contentType: string;
	name: string;
	sections: CMSSection[];
	slug?: string;
	seo?: Record<string, unknown>;
	cmsDocumentId?: string;
}

interface VersionSection {
	data: {
		id: string;
		name: string;
		props: Record<string, unknown>;
		errors: Record<string, unknown>;
	};
}

// ── Auth ────────────────────────────────────────────────────
async function getAuthToken(): Promise<string> {
	let appKey = process.env.VTEX_APP_KEY;
	let appToken = process.env.VTEX_APP_TOKEN;

	if (!appKey || !appToken) {
		const envPath = path.join(CWD, '.env');
		if (fs.existsSync(envPath)) {
			const envContent = fs.readFileSync(envPath, 'utf-8');
			const vars: Record<string, string> = {};
			for (const line of envContent.split('\n')) {
				const match = line.match(/^([^#=]+)=(.*)$/);
				if (match) vars[match[1].trim()] = match[2].trim();
			}
			appKey = appKey || vars.VTEX_APP_KEY;
			appToken = appToken || vars.VTEX_APP_TOKEN;
		}
	}

	if (appKey && appToken) {
		console.log('  Using appKey/appToken authentication');
		return exchangeToken(appKey, appToken);
	}

	throw new Error(
		'Missing VTEX_APP_KEY and VTEX_APP_TOKEN. Set them as env vars or in a .env file at the project root.',
	);
}

async function exchangeToken(appKey: string, appToken: string): Promise<string> {
	const resp = await fetch(AUTH_URL, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ appkey: appKey, apptoken: appToken }),
	});
	const data = await resp.json();
	if (data.authStatus !== 'Success' || !data.token) {
		throw new Error(`Auth failed: ${data.authStatus || 'unknown'}`);
	}
	return data.token;
}

// ── GraphQL helpers ─────────────────────────────────────────
async function gqlPersistedQuery(
	token: string,
	operationName: string,
	hash: string,
	variables: Record<string, unknown>,
	provider = 'vtex.admin-cms-graphql-rc@1.x',
) {
	const varsB64 = Buffer.from(JSON.stringify(variables)).toString('base64');

	const resp = await fetch(GQL_URL, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			VtexIdclientAutCookie: token,
			Cookie: `VtexIdclientAutCookie=${token}`,
		},
		body: JSON.stringify({
			operationName,
			variables: {},
			extensions: {
				persistedQuery: {
					version: 1,
					sha256Hash: hash,
					sender: 'vtex.admin-cms@1.x',
					provider,
				},
				variables: varsB64,
			},
		}),
	});

	const data = await resp.json();
	if (data.errors?.length) {
		throw new Error(`GraphQL error (${operationName}): ${data.errors[0].message}`);
	}
	return data.data;
}

// ── CMS operations ──────────────────────────────────────────
async function getDocumentId(token: string, contentType: string): Promise<string | null> {
	const resp = await fetch(`${CMS_READ_URL}/${contentType}`, {
		headers: { VtexIdclientAutCookie: token },
	});
	const data = await resp.json();
	const docs = data?.data;
	if (!docs || docs.length === 0) return null;
	return docs[0].id;
}

async function getDocumentVersion(token: string, contentType: string, contentId: string) {
	const data = await gqlPersistedQuery(token, 'initializationDataAndContent', HASHES.initializationDataAndContent, {
		contentTypeId: contentType,
		contentId,
	});

	const doc = data.document;
	const edges = doc?.variants?.edges ?? [];
	if (edges.length === 0) throw new Error(`No variants found for ${contentType}/${contentId}`);

	const variant = edges[0].node;
	return {
		versionId: variant.id as string,
		currentSections: (variant.sections ?? []) as Array<{ id: string; name: string; data: Record<string, unknown> }>,
	};
}

async function publishSections(token: string, documentId: string, versionId: string, sections: VersionSection[]) {
	await gqlPersistedQuery(token, 'PublishByReleases', HASHES.publishByReleases, {
		input: {
			builderId: BUILDER_ID,
			documentId,
			documentVersionId: versionId,
			documentVersionSections: sections,
		},
	});
}

// ── Content file helpers ────────────────────────────────────
function loadContentDefinitions(): ContentDefinition[] {
	if (!fs.existsSync(CONTENT_DIR)) {
		throw new Error(`Content directory not found: ${CONTENT_DIR}`);
	}

	const out: ContentDefinition[] = [];
	const walk = (dir: string) => {
		for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, entry.name);
			if (entry.isDirectory()) walk(full);
			else if (entry.name.endsWith('.json')) {
				out.push(JSON.parse(fs.readFileSync(full, 'utf-8')) as ContentDefinition);
			}
		}
	};
	walk(CONTENT_DIR);
	return out;
}

/** Unique section id (timestamp + index) to avoid collapsing same-named sections. */
function uniqueId(idx: number): string {
	return `${Date.now()}-${idx}`;
}

function slugifyFilename(input: string): string {
	return (
		input
			.trim()
			.replace(/^\//, '')
			.replace(/[^a-zA-Z0-9._/-]+/g, '-')
			.replace(/\//g, '__')
			.replace(/-+/g, '-')
			.replace(/^-|-$/g, '')
			.toLowerCase() || 'untitled'
	);
}

interface CmsListDoc {
	id: string;
	name?: string;
}

interface CmsFullDoc {
	id: string;
	name: string;
	type: string;
	status?: string;
	sections?: Array<{ id?: string; name: string; data: Record<string, unknown> }>;
	settings?: { seo?: { slug?: string; title?: string; description?: string; [k: string]: unknown } };
}

async function listContentTypeIds(token: string): Promise<string[]> {
	const resp = await fetch(CMS_READ_URL, { headers: { VtexIdclientAutCookie: token } });
	const data = await resp.json();
	const types = (data?.contentTypes ?? []) as Array<{ id: string }>;
	return types.map((t) => t.id);
}

async function listDocuments(token: string, contentType: string): Promise<CmsListDoc[]> {
	const resp = await fetch(`${CMS_READ_URL}/${contentType}`, {
		headers: { VtexIdclientAutCookie: token },
	});
	const data = await resp.json();
	return (data?.data ?? []) as CmsListDoc[];
}

async function fetchDocument(token: string, contentType: string, id: string): Promise<CmsFullDoc> {
	const resp = await fetch(`${CMS_READ_URL}/${contentType}/${id}`, {
		headers: { VtexIdclientAutCookie: token },
	});
	if (!resp.ok) {
		throw new Error(`Failed to fetch ${contentType}/${id}: HTTP ${resp.status}`);
	}
	return (await resp.json()) as CmsFullDoc;
}

async function pullContent(token: string) {
	console.log('⬇️  Pull mode: exporting live CMS → local files (no publish)\n');
	fs.mkdirSync(CONTENT_DIR, { recursive: true });

	const typeIds = await listContentTypeIds(token);
	console.log(`📚 Content types in builder: ${typeIds.join(', ')}\n`);

	let written = 0;
	let skippedEmpty = 0;

	for (const contentType of typeIds) {
		if (onlyArg && !onlyArg.includes(contentType)) {
			console.log(`⏭️  ${contentType}: skipped (--only filter)`);
			continue;
		}

		const docs = await listDocuments(token, contentType);
		if (docs.length === 0) {
			console.log(`—  ${contentType}: no documents`);
			skippedEmpty++;
			continue;
		}

		const multi = docs.length > 1;
		if (multi) {
			fs.mkdirSync(path.join(CONTENT_DIR, contentType), { recursive: true });
		}

		console.log(`\n━━━ ${contentType} (${docs.length} document(s)) ━━━`);

		const usedNames = new Set<string>();

		for (const listDoc of docs) {
			const full = await fetchDocument(token, contentType, listDoc.id);
			const sections: CMSSection[] = (full.sections ?? []).map((s) => ({
				name: s.name,
				data: s.data ?? {},
			}));
			const seo = full.settings?.seo;
			const slug = seo?.slug;

			const definition: ContentDefinition = {
				contentType,
				name: full.name || listDoc.name || contentType,
				sections,
				...(slug ? { slug } : {}),
				...(seo ? { seo } : {}),
				cmsDocumentId: full.id,
			};

			let baseName = slugifyFilename(slug || full.name || full.id);
			if (usedNames.has(baseName)) {
				baseName = `${baseName}__${full.id.slice(0, 8)}`;
			}
			usedNames.add(baseName);

			const filePath = multi
				? path.join(CONTENT_DIR, contentType, `${baseName}.json`)
				: path.join(CONTENT_DIR, `${contentType}.json`);

			fs.writeFileSync(filePath, `${JSON.stringify(definition, null, 2)}\n`, 'utf-8');
			written++;
			console.log(
				`  ✅ ${path.relative(CWD, filePath)}  (${sections.length} sections${slug ? `, slug=${slug}` : ''})`,
			);
		}
	}

	console.log(`\n🎉 Pull done — wrote ${written} file(s); ${skippedEmpty} empty content type(s).`);
}

// ── Main ────────────────────────────────────────────────────
async function main() {
	console.log(`🏬 Account: ${ACCOUNT}  |  Builder: ${BUILDER_ID}`);
	console.log(`📁 Content dir: ${CONTENT_DIR}`);
	if (isPull) console.log('⬇️  Pull mode: export only');
	if (isForce) console.log('⚡ Force mode: JSON overwrites all section props');
	if (isDiffOnly) console.log('🔍 Diff-only mode: no changes will be applied');

	console.log('\n🔐 Authenticating with VTEX...');
	const token = await getAuthToken();
	console.log('✅ Authenticated\n');

	if (isPull) {
		await pullContent(token);
		return;
	}

	const definitions = loadContentDefinitions();
	console.log(`📂 Found ${definitions.length} content definition(s)\n`);

	for (const def of definitions) {
		console.log(`\n━━━ ${def.name} (${def.contentType}) ━━━`);

		if (onlyArg && !onlyArg.includes(def.contentType)) {
			console.log(`  ⏭️  Skipped (not in --only filter)`);
			continue;
		}

		const docId = await getDocumentId(token, def.contentType);
		if (!docId) {
			console.log(`  ⚠️  No document found for "${def.contentType}". Create it in the CMS admin and re-run.`);
			continue;
		}
		console.log(`  📄 Document: ${docId}`);

		const { versionId, currentSections } = await getDocumentVersion(token, def.contentType, docId);
		console.log(`  📌 Version: ${versionId}`);
		console.log(
			`  📋 Current sections (${currentSections.length}): ${currentSections.map((s) => s.name).join(', ')}`,
		);

		const currentNames = currentSections.map((s) => s.name);
		const desiredNames = def.sections.map((s) => s.name);
		const toAdd = desiredNames.filter((n) => !currentNames.includes(n));
		const toRemove = currentNames.filter((n) => !desiredNames.includes(n));

		console.log(`  🎯 Desired sections (${def.sections.length}): ${desiredNames.join(', ')}`);
		if (toAdd.length > 0) console.log(`  ➕ To add: ${toAdd.join(', ')}`);
		if (toRemove.length > 0) console.log(`  ➖ To remove: ${toRemove.join(', ')}`);

		const namesMatch = JSON.stringify(currentNames) === JSON.stringify(desiredNames);
		if (!isForce && toAdd.length === 0 && toRemove.length === 0 && namesMatch) {
			console.log(`  ✅ Already in sync (section names match — use --force to update props)`);
			continue;
		}

		if (isDiffOnly) {
			console.log(`  ℹ️  diff-only — nothing applied`);
			continue;
		}

		// Merge strategy:
		//  FORCE → JSON data for every section, fresh unique ids (avoids collapsing
		//          same-named sections like multiple ProductShelf / BannerGrid).
		//  DEFAULT → keep CMS props for existing sections; insert JSON data only for
		//            new sections. A consumed-id Set maps duplicate names correctly.
		const consumedIds = new Set<string>();
		const mergedSections: VersionSection[] = def.sections.map((desired, idx) => {
			if (isForce) {
				return { data: { id: uniqueId(idx), name: desired.name, props: desired.data, errors: {} } };
			}
			const existing = currentSections.find((cs) => cs.name === desired.name && !consumedIds.has(cs.id));
			if (existing) {
				consumedIds.add(existing.id);
				return { data: { id: existing.id, name: existing.name, props: existing.data, errors: {} } };
			}
			return { data: { id: uniqueId(idx), name: desired.name, props: desired.data, errors: {} } };
		});

		console.log(`  🚀 Publishing ${mergedSections.length} sections...`);
		try {
			await publishSections(token, docId, versionId, mergedSections);
			console.log(`  ✅ Published!`);
		} catch (err) {
			console.error(`  ❌ Publish failed:`, (err as Error).message);
		}
	}

	console.log('\n🎉 Done!');
}

main().catch((err) => {
	console.error('Fatal error:', err.message);
	process.exit(1);
});
