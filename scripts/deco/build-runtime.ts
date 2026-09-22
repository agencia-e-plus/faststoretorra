import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { build } from 'esbuild';
import prettier from 'prettier';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const outfile = path.join(projectRoot, 'src/server/vendor/deco-cms.cjs');
const blocksOutfile = path.join(projectRoot, '.deco/blocks.gen.json');
// The adapter `require`s this at boot; it is what gets bundled into the Next build. It used
// to be a symlink to `.deco/blocks.gen.json`, but that coupled the Next webpack graph to the
// file the dev watcher rewrites for the Deco CMS editor — so every edit forced a recompile.
// Emitting it as its own real file (regenerated here on dev/build/prepub) decouples the two:
// the watcher can keep `.deco/blocks.gen.json` in sync for the CMS without touching the Next
// bundle. Prod is unchanged — same content, bundled via the same `require`.
const vendorBlocksOutfile = path.join(projectRoot, 'src/server/vendor/deco-blocks.json');

function blockId(filename: string): string {
	const stem = filename.replace(/\.json$/, '');
	try {
		return decodeURIComponent(stem);
	} catch {
		return stem;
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

const metaSource = path.join(projectRoot, '.deco/meta.gen.json');
const skipLazyOutfile = path.join(projectRoot, 'src/server/skip-lazy.generated.json');

// Sections whose schema declares `skipLazyLoadingSection.default === true`, baked into a JSON
// the adapter imports. It used to read `.deco/meta.gen.json` from disk at runtime, but that file
// is not traced into the production bundle, so on WebOps every section silently fell back to
// lazy (client-only) rendering — PLP grids, SEO text and FAQ were missing from the HTML.
// Definition keys are `base64(<source path>)@Props`; the section name is the source file stem.
async function buildSkipLazyDefaults(): Promise<void> {
	let names: string[] = [];
	try {
		const meta = JSON.parse(await readFile(metaSource, 'utf8')) as {
			schema?: { definitions?: Record<string, { properties?: Record<string, { default?: unknown }> }> };
		};
		const found = new Set<string>();
		for (const [key, definition] of Object.entries(meta.schema?.definitions ?? {})) {
			if (!key.endsWith('@Props')) continue;
			if (definition?.properties?.skipLazyLoadingSection?.default !== true) continue;
			const source = Buffer.from(key.slice(0, -'@Props'.length), 'base64').toString('utf8');
			const name = /(?:^|\/)([^/]+)\.tsx?$/.exec(source)?.[1];
			if (name) found.add(name);
		}
		names = Array.from(found).sort();
	} catch {
		console.warn(
			`deco runtime: no ${path.relative(projectRoot, metaSource)} found; skipLazy schema defaults empty.`,
		);
	}
	await writeFile(skipLazyOutfile, `${JSON.stringify(names, null, '\t')}\n`);
	console.log(
		`deco runtime: wrote ${names.length} skipLazy schema default(s) to ${path.relative(projectRoot, skipLazyOutfile)}`,
	);
}

async function main(): Promise<void> {
	await mkdir(path.dirname(outfile), { recursive: true });
	const blocksDir = path.join(projectRoot, '.deco/blocks');
	const blockFiles = (await readdir(blocksDir)).filter((filename) => filename.endsWith('.json')).sort();
	const blocks = Object.fromEntries(
		await Promise.all(
			blockFiles.map(async (filename) => [
				blockId(filename),
				JSON.parse(await readFile(path.join(blocksDir, filename), 'utf8')),
			]),
		),
	);
	// Format with the project's prettier config so this matches the committed
	// file byte-for-byte and does not churn on every dev/build run.
	const formattedBlocks = await prettier.format(JSON.stringify(blocks), {
		...(await prettier.resolveConfig(blocksOutfile)),
		parser: 'json',
	});
	await writeFile(blocksOutfile, formattedBlocks);
	// Same content, second real file: the one the adapter requires / Next bundles.
	await writeFile(vendorBlocksOutfile, formattedBlocks);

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
		// The bundle runs on modern Node, but FastStore transpiles it through Babel
		// (its `@cypress/code-coverage` istanbul plugin turns off Next's SWC), and
		// that Babel setup cannot parse ES2022 class private methods — which the
		// bundled `urlpattern-polyfill` uses. Target es2020 so esbuild downlevels
		// private methods/fields to syntax Babel accepts. `target` only affects
		// syntax; the URLPattern API is supplied by the polyfill in runtime-entry.ts.
		target: 'es2020',
	});

	console.log(
		`deco runtime: bundled ${path.relative(projectRoot, outfile)} and ${blockFiles.length} block(s) into ${path.relative(projectRoot, blocksOutfile)}`,
	);

	await buildRedirects(blocks);
	await buildSkipLazyDefaults();
}

void main();
