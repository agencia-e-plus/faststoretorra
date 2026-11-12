/**
 * One-off: folds the legacy redirect spreadsheet (`.deco/redirects.csv`, ~16k `from,to,type` rows
 * from lojastorra-2 and the VTEX export, see import-lojastorra2-redirects.ts) into the `Redirects`
 * block, the only block Deco CMS v8 routes. The store serves every redirect from the hosted
 * release through the SDK (`client.redirects()` + `matchRoute`, src/server/deco-redirects.ts);
 * nothing reads the CSV at build or run time any more.
 *
 * The rows are compiled with the rules the v7 build table (scripts/deco/build-runtime.ts on the
 * v7 integration) applied, so the same paths redirect to the same places:
 * - FastStore's matcher only sees the pathname (getRedirect runs in getStaticProps), so a `from`
 *   query is dropped and the variants of one path collapse onto it; the first row for a path wins
 *   (the CSV is sorted, so the bare `/x` comes before `/x?…`);
 * - a path with `#` or whitespace (dead legacy data that never matches a request) and VTEX
 *   template rows (`{…}`) are skipped;
 * - a rule the `Redirects` block already has for a path wins over every row for it (v7: the
 *   blocks were read first).
 * Paths compare as `matchRoute` reads them (segments, percent-decoded), so no two rules reach the
 * same route (`deco check` rejects that), and a rule whose target is its own route (`/x/` -> `/x`,
 * which Next already redirects, or `/x` -> `/x`) is left out: `matchRoute` drops it anyway. A
 * same-site target (`https://www.lojastorra.com.br/x`) is written relative (`/x`).
 *
 * Usage: `bun scripts/deco/fold-redirects-csv.ts` (rewrites `.deco/blocks/Redirects.json`).
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const csvFile = path.join(projectRoot, '.deco/redirects.csv');
const blockFile = path.join(projectRoot, '.deco/blocks/Redirects.json');
const SAME_SITE = /^https?:\/\/(?:www\.)?lojastorra\.com\.br(?=[/?#]|$)/i;

type Rule = { from: string; to: string; permanent: boolean };

// RFC4180 CSV tokenizer: the VTEX export quotes fields containing commas.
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
		} else if (c === '"') inQuotes = true;
		else if (c === ',') {
			row.push(field);
			field = '';
		} else if (c === '\n') {
			row.push(field);
			rows.push(row);
			row = [];
			field = '';
		} else if (c !== '\r') field += c;
	}
	if (field.length || row.length) {
		row.push(field);
		rows.push(row);
	}
	return rows;
}

const safeDecode = (segment: string): string => {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
};

/** The route a `from` reaches in `matchRoute`: its decoded path segments. */
const routeKey = (from: string): string =>
	from.split(/[?#]/, 1)[0].split('/').filter(Boolean).map(safeDecode).join('/');

const relative = (to: string): string => {
	const local = to.replace(SAME_SITE, '');
	return local === to ? to : local.startsWith('/') ? local : `/${local}`;
};

/** Whether a rule sends its route to itself (a relative target on the same route). */
const selfLoop = (from: string, to: string): boolean => to.startsWith('/') && routeKey(to) === routeKey(from);

async function main(): Promise<void> {
	const block = JSON.parse(await readFile(blockFile, 'utf8')) as { __resolveType: string; redirects: Rule[] };
	const seen = new Set<string>();
	const rules: Rule[] = [];
	let loops = 0;
	for (const rule of block.redirects) {
		seen.add(routeKey(rule.from));
		const to = relative(rule.to);
		if (selfLoop(rule.from, to)) loops++;
		else rules.push({ ...rule, to });
	}
	const fromBlock = rules.length;

	let skipped = 0;
	let collapsed = 0;
	const rows = parseCsvRows(await readFile(csvFile, 'utf8'));
	for (let i = 0; i < rows.length; i++) {
		const from = (rows[i][0] ?? '').trim();
		const to = (rows[i][1] ?? '').trim();
		const type = (rows[i][2] ?? '').trim();
		if (i === 0 && from.toLowerCase() === 'from') continue;
		if (!from.startsWith('/') || !to || from.includes('{') || to.includes('{')) {
			skipped++;
			continue;
		}
		const pathname = from.split('?', 1)[0];
		if (/[#\s]/.test(pathname)) {
			skipped++;
			continue;
		}
		const key = routeKey(pathname);
		if (seen.has(key)) {
			collapsed++;
			continue;
		}
		seen.add(key);
		if (selfLoop(pathname, relative(to))) {
			loops++;
			continue;
		}
		rules.push({ from: pathname, to: relative(to), permanent: type !== 'temporary' });
	}

	await writeFile(blockFile, `${JSON.stringify({ ...block, redirects: rules }, null, '\t')}\n`);
	console.log(
		`fold-redirects-csv: ${rules.length} rules in ${path.relative(projectRoot, blockFile)} ` +
			`(${fromBlock} from the block, ${rules.length - fromBlock} from the CSV; ` +
			`${collapsed} CSV rows collapsed onto a path already covered, ${loops} self-loops and ${skipped} rows skipped)`,
	);
}

void main().catch((error) => {
	console.error(error);
	process.exit(1);
});
