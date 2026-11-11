/**
 * One-off migration of redirects from the legacy Deco-native site (deco-sites/lojastorra-2)
 * into this FastStore repo. Two shapes, mirroring how the legacy site stored them:
 *
 *   1. INDIVIDUAL blocks — the ~260 hand-curated `website/loaders/redirect.ts` blocks (one
 *      `{from,to,type}` each) are copied VERBATIM into `.deco/blocks/`, keeping their original
 *      filenames. They stay individual files, like on lojastorra-2, so each is diffable and
 *      versioned on its own. They are tiny (~40KB total); the Deco CMS adapter ignores them
 *      (it only serves `pages-*`) and build-runtime just bundles them like any other block.
 *
 *   2. SPREADSHEET — the VTEX redirect export CSV plus the legacy array blocks
 *      (`redirects.ts`/`redirectsFromCsv.ts`) are ~16k machine-generated rows that were never
 *      individual files. They are written to `.deco/redirects.csv` (a single, spreadsheet-
 *      editable `from,to,type` file, kept OUTSIDE `.deco/blocks/` so it is not pulled into the
 *      runtime bundle). Rows whose `from` is already covered by a block are dropped (block wins).
 *
 * This is a ONE-OFF migration, from the v7 integration. On Deco CMS v8 nothing reads the CSV or
 * the individual blocks: their rules live in the `Redirects` block (the v7-to-v8 migration folded
 * the blocks, scripts/deco/fold-redirects-csv.ts the CSV), served from the hosted release
 * (src/server/deco-redirects.ts). Edit redirects there, in Studio. If this is ever re-run, run the
 * fold afterwards. VTEX template rows (`{nomeDepartamento}`, …) are dynamic rewriter rules with no
 * static equivalent and are skipped.
 *
 * Usage:
 *   LOJASTORRA2_BLOCKS_DIR=../lojastorra-2/.deco/blocks \
 *   TORRA_REDIRECTS_CSV_URL=https://decoims.com/.../redirects-torra-vtex-16102025.csv.css \
 *   bun scripts/deco/import-lojastorra2-redirects.ts
 * `TORRA_REDIRECTS_CSV_FILE` (a local path) takes precedence over the URL when set.
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SRC_DIR =
	process.env.LOJASTORRA2_BLOCKS_DIR ?? path.resolve(import.meta.dirname, '../../../lojastorra-2/.deco/blocks');
const CSV_URL =
	process.env.TORRA_REDIRECTS_CSV_URL ??
	'https://decoims.com/lojastorra-2/ea9b1042-01b3-4f0d-a29a-c7cdda3f7532/redirects-torra-vtex-16102025.csv.css';
const CSV_FILE = process.env.TORRA_REDIRECTS_CSV_FILE;
const BLOCKS_OUT_DIR = path.resolve(import.meta.dirname, '../../.deco/blocks');
const OUT_FILE = path.resolve(import.meta.dirname, '../../.deco/redirects.csv');

type Rec = Record<string, unknown>;
type RawRedirect = { from: string; to: string; type: 'permanent' | 'temporary' };

const isRec = (v: unknown): v is Rec => v !== null && typeof v === 'object' && !Array.isArray(v);
const isRedirectPair = (o: unknown): o is { from: string; to: string; type?: unknown } =>
	isRec(o) && typeof o.from === 'string' && o.from.startsWith('/') && typeof o.to === 'string' && !!o.to;

// Copy the individual `.redirect` blocks verbatim into `.deco/blocks/`, and collect their
// `from`s so the spreadsheet can defer to them. Array blocks feed the spreadsheet instead.
async function importBlocks(
	spreadsheet: RawRedirect[],
): Promise<{ copied: number; froms: Set<string>; unparsable: number }> {
	const froms = new Set<string>();
	let copied = 0;
	let unparsable = 0;
	const files = (await readdir(SRC_DIR)).filter((f) => f.endsWith('.json')).sort();
	for (const file of files) {
		let raw: string;
		let block: unknown;
		try {
			raw = await readFile(path.join(SRC_DIR, file), 'utf8');
			block = JSON.parse(raw);
		} catch {
			unparsable++;
			continue;
		}
		if (!isRec(block)) continue;
		if (isRedirectPair(block.redirect)) {
			// Individual redirect block → keep as its own file, byte-for-byte.
			await writeFile(path.join(BLOCKS_OUT_DIR, file), raw);
			froms.add(block.redirect.from);
			copied++;
		} else if (Array.isArray(block.redirects)) {
			// Array block (redirects.ts / redirectsFromCsv.ts) → into the spreadsheet.
			for (const o of block.redirects) {
				if (isRedirectPair(o))
					spreadsheet.push({
						from: o.from,
						to: o.to,
						type: o.type === 'temporary' ? 'temporary' : 'permanent',
					});
			}
		}
	}
	return { copied, froms, unparsable };
}

// RFC4180 CSV tokenizer. The VTEX export quotes any `from`/`to` that contains a comma (e.g.
// `"/x?map=c,c,b",/y`), so a naive split on the first comma corrupts ~half the rows.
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

function parseCsv(text: string, out: RawRedirect[]): { skippedTemplates: number } {
	let skippedTemplates = 0;
	const rows = parseCsvRows(text);
	for (let i = 0; i < rows.length; i++) {
		const from = (rows[i][0] ?? '').trim();
		const to = (rows[i][1] ?? '').trim();
		if (i === 0 && from.toLowerCase() === 'from') continue;
		if (!from.startsWith('/') || !to) continue;
		if (from.includes('{') || to.includes('{')) {
			skippedTemplates++;
			continue;
		}
		out.push({ from, to, type: 'permanent' });
	}
	return { skippedTemplates };
}

async function readCsv(out: RawRedirect[]): Promise<{ skippedTemplates: number; source: string }> {
	if (CSV_FILE) return { source: CSV_FILE, ...parseCsv(await readFile(CSV_FILE, 'utf8'), out) };
	const res = await fetch(CSV_URL);
	if (!res.ok) throw new Error(`Failed to fetch redirects CSV ${CSV_URL}: HTTP ${res.status}`);
	return { source: CSV_URL, ...parseCsv(await res.text(), out) };
}

async function main(): Promise<void> {
	const spreadsheet: RawRedirect[] = [];
	const blocks = await importBlocks(spreadsheet);
	const fromArrayBlocks = spreadsheet.length;
	const csv = await readCsv(spreadsheet);

	// Dedupe the spreadsheet by `from` (first wins), and defer to any individual block.
	const byFrom = new Map<string, RawRedirect>();
	let coveredByBlock = 0;
	let duplicates = 0;
	let selfRedirect = 0;
	for (const r of spreadsheet) {
		if (r.from === r.to) {
			selfRedirect++;
			continue;
		}
		if (blocks.froms.has(r.from)) {
			coveredByBlock++;
			continue;
		}
		if (byFrom.has(r.from)) {
			duplicates++;
			continue;
		}
		byFrom.set(r.from, r);
	}

	const redirects = [...byFrom.values()].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
	// Write a `from,to,type` CSV — the editable spreadsheet source of truth. build-runtime.ts
	// parses it (tolerant of a plain `from,to` export pasted from VTEX; missing type = permanent).
	const csvField = (v: string): string => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
	const body = redirects.map((r) => `${csvField(r.from)},${csvField(r.to)},${r.type}`).join('\n');
	await writeFile(OUT_FILE, `from,to,type\n${body}\n`);

	const rel = (p: string) => path.relative(path.resolve(import.meta.dirname, '../..'), p);
	console.log(
		`redirects import:\n` +
			`  ${blocks.copied} individual block(s) copied verbatim into ${rel(BLOCKS_OUT_DIR)}/ (${blocks.unparsable} unparsable skipped)\n` +
			`  ${redirects.length} spreadsheet redirect(s) -> ${rel(OUT_FILE)}\n` +
			`    sources: ${fromArrayBlocks} from array blocks + ${csv.source} (${csv.skippedTemplates} VTEX template row(s) skipped)\n` +
			`    dropped: ${coveredByBlock} already covered by a block, ${duplicates} duplicate 'from', ${selfRedirect} self-redirect`,
	);
}

void main();
