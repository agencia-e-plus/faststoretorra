import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { build } from 'esbuild';
import prettier from 'prettier';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const outfile = path.join(projectRoot, 'src/server/vendor/deco-cms.cjs');
// The adapter `require`s these two at boot; they are what gets bundled into the Next build.
// `deco-blocks.json` is the content map (block name -> saved JSON) of the module `deco content`
// generates (`.deco/blocks.gen.ts`), `deco-content.json` its revision and alias table. They are
// real files, regenerated on dev/build/prepub, so the dev watcher (which reloads
// `.deco/blocks` in memory) never touches the Next webpack graph.
const vendorBlocksOutfile = path.join(projectRoot, 'src/server/vendor/deco-blocks.json');
const vendorContentOutfile = path.join(projectRoot, 'src/server/vendor/deco-content.json');
const contentModule = path.join(projectRoot, '.deco/blocks.gen.ts');

function blockId(filename: string): string {
	const stem = filename.replace(/\.json$/, '');
	try {
		return decodeURIComponent(stem);
	} catch {
		return stem;
	}
}

// Saved blocks whose names differ only by letter case can't coexist on a case-insensitive disk
// (macOS default): git checks out one file for both, so a local build silently serves one block
// under the other's name while Linux builds serve both. Fail instead. On macOS the working tree
// can't show the duplicate, so the git index is checked too.
async function assertNoCaseOnlyDuplicates(blocksDir: string): Promise<void> {
	const names = new Set((await readdir(blocksDir)).filter((f) => f.endsWith('.json')));
	try {
		const indexed = execFileSync('git', ['ls-files', '-z', '--', '.'], { cwd: blocksDir, encoding: 'utf8' });
		for (const file of indexed.split('\0')) if (file.endsWith('.json') && !file.includes('/')) names.add(file);
	} catch {
		// Not a git checkout (a deploy tarball): the disk listing is all there is.
	}
	const byLower = new Map<string, string[]>();
	for (const name of Array.from(names)) {
		const key = blockId(name).toLowerCase();
		byLower.set(key, [...(byLower.get(key) ?? []), name]);
	}
	const clashes = Array.from(byLower.values()).filter((list) => list.length > 1);
	if (clashes.length) {
		throw new Error(
			`deco runtime: saved blocks whose names differ only by letter case: ${clashes
				.map((list) => list.join(' / '))
				.join(
					'; ',
				)}. Rename or delete one (and update its references): a case-insensitive disk keeps only one.`,
		);
	}
}

// Committed spreadsheet source of truth (`from,to,type` CSV; a plain `from,to` VTEX export
// also parses, missing type = permanent). Editable by hand; migrated by import-lojastorra2-redirects.ts.
const redirectsSource = path.join(projectRoot, '.deco/redirects.csv');
// Git-ignored lookup table the FastStore matcher (src/redirects/index.ts) imports. Keyed by
// pathname → { d: destination, p: permanent } for O(1) request-time lookups.
const redirectsOutfile = path.join(projectRoot, 'src/server/redirects.generated.json');

type RawRedirect = { from: string; to: string; type?: string };
type RedirectEntry = { d: string; p: boolean };

// RFC4180 CSV tokenizer — the VTEX export quotes fields containing commas.
function parseCsvRows(text: string): string[][] {
	const rows: string[][] = [];
	let field = '';
	let row: string[] = [];
	let inQuotes = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (inQuotes) {
			if (c === '"') {
				if (text[i + 1] === '"') {
					field += '"';
					i++;
				} else inQuotes = false;
			} else field += c;
		} else if (c === '"') {
			inQuotes = true;
		} else if (c === ',') {
			row.push(field);
			field = '';
		} else if (c === '\r') {
			// swallow; the paired \n ends the record
		} else if (c === '\n') {
			row.push(field);
			rows.push(row);
			row = [];
			field = '';
		} else field += c;
	}
	if (field.length || row.length) {
		row.push(field);
		rows.push(row);
	}
	return rows;
}

// Parse `.deco/redirects.csv` (`from,to[,type]`) into raw redirects. Skips the header, blank
// rows, and VTEX template rows (`{…}`) that have no static equivalent.
function redirectsFromCsv(text: string): RawRedirect[] {
	const out: RawRedirect[] = [];
	const rows = parseCsvRows(text);
	for (let i = 0; i < rows.length; i++) {
		const from = (rows[i][0] ?? '').trim();
		const to = (rows[i][1] ?? '').trim();
		const type = (rows[i][2] ?? '').trim();
		if (i === 0 && from.toLowerCase() === 'from') continue;
		if (!from.startsWith('/') || !to || from.includes('{') || to.includes('{')) continue;
		out.push({ from, to, type: type === 'temporary' ? 'temporary' : 'permanent' });
	}
	return out;
}

// Compile raw redirects into the pathname → entry table.
// - The FastStore matcher only sees the pathname (getRedirect runs in getStaticProps, where no
//   query string exists), so a `from` query is stripped and variants collapse onto the pathname.
// - Sorted input means the bare `/x` sorts before `/x?…`, so the canonical (query-less)
//   destination wins a collapse; later disagreements are counted as conflicts and dropped.
// - `#`/whitespace `from`s are legacy junk that can never match real traffic — skipped.
function compileRedirects(redirects: RawRedirect[]): {
	conflicts: number;
	skipped: number;
	table: Record<string, RedirectEntry>;
} {
	const table: Record<string, RedirectEntry> = {};
	let conflicts = 0;
	let skipped = 0;
	for (const { from, to, type } of redirects) {
		if (typeof from !== 'string' || typeof to !== 'string') continue;
		const pathname = from.split('?', 1)[0];
		// A `#` fragment or whitespace in the path is dead legacy data (old accented category
		// names, `/undefined#`, …) that can never match a decoded request pathname — skip it.
		if (!pathname.startsWith('/') || /[#\s]/.test(pathname)) {
			skipped++;
			continue;
		}
		const existing = table[pathname];
		if (existing) {
			if (existing.d !== to) conflicts++;
			continue; // first (canonical) destination wins
		}
		table[pathname] = { d: to, p: type !== 'temporary' };
	}
	return { conflicts, skipped, table };
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Pull `{from,to,type}` out of a block value: an individual `.redirect` object or a
// legacy `.redirects` array. Anything else (pages, header, …) contributes nothing.
function redirectsFromBlock(value: unknown): RawRedirect[] {
	if (!isRecord(value)) return [];
	const out: RawRedirect[] = [];
	const pairs: unknown[] = [];
	if (isRecord(value.redirect)) pairs.push(value.redirect);
	if (Array.isArray(value.redirects)) pairs.push(...value.redirects);
	for (const p of pairs) {
		if (isRecord(p) && typeof p.from === 'string' && typeof p.to === 'string') {
			out.push({ from: p.from, to: p.to, type: typeof p.type === 'string' ? p.type : undefined });
		}
	}
	return out;
}

// Compile the redirect table from BOTH sources, individual blocks first so a hand-curated
// block wins the pathname collapse over a spreadsheet row for the same path.
async function buildRedirects(blocks: Record<string, unknown>): Promise<void> {
	const redirects: RawRedirect[] = [];
	for (const value of Object.values(blocks)) redirects.push(...redirectsFromBlock(value));
	const fromBlocks = redirects.length;
	try {
		redirects.push(...redirectsFromCsv(await readFile(redirectsSource, 'utf8')));
	} catch {
		console.warn(
			`deco runtime: no ${path.relative(projectRoot, redirectsSource)} found; using block redirects only.`,
		);
	}
	const { conflicts, skipped, table } = compileRedirects(redirects);
	const formatted = await prettier.format(JSON.stringify(table), {
		...(await prettier.resolveConfig(redirectsOutfile)),
		parser: 'json',
	});
	await writeFile(redirectsOutfile, formatted);
	console.log(
		`deco runtime: compiled ${Object.keys(table).length} redirect(s) into ${path.relative(projectRoot, redirectsOutfile)} ` +
			`(${fromBlocks} from blocks + ${redirects.length - fromBlocks} from ${path.basename(redirectsSource)}, ` +
			`${conflicts} query-variant conflict(s) dropped, ${skipped} junk path(s) skipped).`,
	);
}

const schemaSource = path.join(projectRoot, '.deco/schema.gen.json');
const skipLazyOutfile = path.join(projectRoot, 'src/server/skip-lazy.generated.json');

const blockMapSource = path.join(projectRoot, '.deco/index.ts');

/**
 * Block name -> FastStore section name, read from the block map (.deco/index.ts): each section
 * block is `const x = section<…>('Name')` and is registered as `'block-name': x` (once under its
 * short name, once under its v7 alias). Reading the map, not a block-name convention, keeps the
 * defaults right when the v7 aliases are removed.
 */
function sectionComponentsByBlock(source: string): Map<string, string> {
	const components = new Map<string, string>();
	for (const match of source.matchAll(/const\s+(\w+)\s*=\s*section<[\s\S]*?>\(\s*['"]([^'"]+)['"]\s*\)/g)) {
		components.set(match[1], match[2]);
	}
	const byBlock = new Map<string, string>();
	const body = source.slice(source.indexOf('export default'));
	for (const match of body.matchAll(/^\s*(?:['"]([^'"]+)['"]|([A-Za-z_$][\w$]*))\s*:\s*(\w+)\s*,?\s*$/gm)) {
		const component = components.get(match[3]);
		if (component) byBlock.set(match[1] ?? match[2], component);
	}
	return byBlock;
}

// Sections whose schema declares `skipLazyLoadingSection.default === true`, baked into a JSON
// the adapter imports. Reading the schema from disk at runtime silently failed on WebOps (it is
// not traced into the production bundle), so every section fell back to lazy (client-only)
// rendering: PLP grids, SEO text and FAQ were missing from the HTML.
// `deco schema` keys a block's props as `base64(<block name>)@Props`; the block map says which
// FastStore section each block name renders.
async function buildSkipLazyDefaults(): Promise<void> {
	const byBlock = sectionComponentsByBlock(await readFile(blockMapSource, 'utf8'));
	if (byBlock.size === 0) throw new Error(`deco runtime: no section blocks found in ${blockMapSource}`);
	let names: string[] = [];
	try {
		const meta = JSON.parse(await readFile(schemaSource, 'utf8')) as {
			schema?: { definitions?: Record<string, { properties?: Record<string, { default?: unknown }> }> };
		};
		const found = new Set<string>();
		for (const [key, definition] of Object.entries(meta.schema?.definitions ?? {})) {
			if (!key.endsWith('@Props')) continue;
			if (definition?.properties?.skipLazyLoadingSection?.default !== true) continue;
			const block = Buffer.from(key.slice(0, -'@Props'.length), 'base64').toString('utf8');
			const name = byBlock.get(block);
			if (name) found.add(name);
		}
		names = Array.from(found).sort();
	} catch {
		console.warn(
			`deco runtime: no ${path.relative(projectRoot, schemaSource)} found (run deco schema); skipLazy schema defaults empty.`,
		);
	}
	await writeFile(skipLazyOutfile, `${JSON.stringify(names, null, '\t')}\n`);
	console.log(
		`deco runtime: wrote ${names.length} skipLazy schema default(s) to ${path.relative(projectRoot, skipLazyOutfile)}`,
	);
}

async function main(): Promise<void> {
	await mkdir(path.dirname(outfile), { recursive: true });
	await assertNoCaseOnlyDuplicates(path.join(projectRoot, '.deco/blocks'));

	// The content module is generated (and gitignored): write it first, so this script works on
	// its own as well as after `prebuild`/`predev`.
	execFileSync(path.join(projectRoot, 'node_modules/.bin/deco'), ['content'], { cwd: projectRoot, stdio: 'inherit' });
	const { default: content } = (await import(pathToFileURL(contentModule).href)) as {
		default: { revision: string; blocks: Record<string, unknown>; aliases?: Record<string, string> };
	};
	const blocks = content.blocks;

	const formattedBlocks = await prettier.format(JSON.stringify(blocks), {
		...(await prettier.resolveConfig(vendorBlocksOutfile)),
		parser: 'json',
	});
	await writeFile(vendorBlocksOutfile, formattedBlocks);
	await writeFile(
		vendorContentOutfile,
		`${JSON.stringify({ revision: content.revision, aliases: content.aliases ?? {} }, null, '\t')}\n`,
	);

	await build({
		banner: {
			js: '// Generated by scripts/deco/build-runtime.ts. Do not edit manually.',
		},
		bundle: true,
		entryPoints: [path.join(import.meta.dirname, 'runtime-entry.ts')],
		external: ['react', 'react-dom'],
		format: 'cjs',
		logLevel: 'warning',
		minify: false,
		outfile,
		platform: 'node',
		sourcemap: false,
		// FastStore transpiles this bundle through Babel (its `@cypress/code-coverage` istanbul
		// plugin turns off Next's SWC), and that Babel setup cannot parse ES2022 class private
		// methods/fields, which @decocms/blocks uses. Target es2020 so esbuild downlevels them.
		target: 'es2020',
	});

	console.log(
		`deco runtime: bundled ${path.relative(projectRoot, outfile)} and ${Object.keys(blocks).length} block(s) ` +
			`(revision ${content.revision.slice(0, 12)}) into ${path.relative(projectRoot, vendorBlocksOutfile)}`,
	);

	await buildRedirects(blocks);
	await buildSkipLazyDefaults();
}

void main().catch((error) => {
	console.error(error);
	process.exit(1);
});
