/**
 * One-off migration: convert the production Deco-native site (deco-sites/lojastorra-2)
 * pages into the FastStore `.deco/blocks` format this repo's Deco CMS adapter consumes.
 *
 * The FastStore sections were rebuilt with DIFFERENT prop schemas than their Deco-native
 * counterparts, so this is not a passthrough — each supported section has a bespoke prop
 * transformer below. Sections without a transformer (no FastStore equivalent, or not yet
 * mapped) are DROPPED (best-effort conversion, agreed with the team).
 *
 * Usage:  LOJASTORRA2_BLOCKS_DIR=../lojastorra-2/.deco/blocks bun scripts/deco/import-lojastorra2.ts
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SRC_DIR =
	process.env.LOJASTORRA2_BLOCKS_DIR ?? path.resolve(import.meta.dirname, '../../../lojastorra-2/.deco/blocks');
const OUT_DIR = path.resolve(import.meta.dirname, '../../.deco/blocks');

const DEFAULT_MARGINS = {
	desktop: { marginTop: '0px', marginBottom: '0px' },
	mobile: { marginTop: '0px', marginBottom: '0px' },
};

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => v !== null && typeof v === 'object' && !Array.isArray(v);

// A Deco matcher string (`/feminino/*`, `/feminino`, `*`) → FastStore matcherConfig.
// An empty/`*` matcher becomes a match-all (empty matchers array).
function matcherConfig(raw: unknown): Rec {
	const value = typeof raw === 'string' ? raw : isRec(raw) && typeof raw.matcher === 'string' ? raw.matcher : '';
	const cleaned = value
		.replace(/\/\*+$/, '')
		.replace(/^\*+$/, '')
		.trim();
	if (!cleaned) return { matchers: [] };
	return { matchers: [{ matcherType: 'url', urlRegex: cleaned }] };
}

// `release:desc` → `release_desc` (FastStore uses underscores).
const mapSort = (s: unknown): string => (typeof s === 'string' && s ? s.replace(/:/g, '_') : 'release_desc');

// Deco lazy-loads sections via `website/sections/Rendering/Lazy.tsx`, which wraps the real
// section under a `section` prop. Unwrap it (recursively) so the inner section is converted.
function unwrapLazy(sec: unknown): Rec | null {
	let current = sec;
	for (let i = 0; i < 8 && isRec(current); i++) {
		const rt = current.__resolveType;
		if (typeof rt === 'string' && rt.includes('Rendering/Lazy')) {
			current = current.section ?? (Array.isArray(current.sections) ? current.sections[0] : null);
			continue;
		}
		return current;
	}
	return isRec(current) ? current : null;
}

// Leaf component name from a Deco resolveType: `site/sections/Content/Breadcrumbs.tsx` → `Breadcrumbs`.
function leafName(resolveType: unknown): string | null {
	if (typeof resolveType !== 'string') return null;
	const m = /^site\/sections\/(?:.*\/)?([^/]+)\.(?:tsx|ts)$/.exec(resolveType);
	return m ? m[1] : null;
}

// ---- per-section transformers (Deco-native props → FastStore props) ----
// Each returns the FastStore section object, or null to drop.

function tSearchResult(sec: Rec): Rec | null {
	const page = isRec(sec.page) ? sec.page : {};
	const facets = Array.isArray(page.selectedFacets) ? (page.selectedFacets as Rec[]) : [];
	const cluster = facets.find((f) => f.key === 'productClusterIds');
	const first = typeof page.count === 'number' ? page.count : 36;
	const sort = mapSort(page.sort);
	const searchProps = cluster
		? { type: 'cluster', clusterId: String(cluster.value), first, sort }
		: { type: 'advanced', selectedFacets: facets, first, sort };
	const titlesSEOPLPs = Array.isArray(sec.titlesSEOPLPs)
		? (sec.titlesSEOPLPs as Rec[]).map((t) => ({
				matcherConfig: {},
				title: t.title ?? '',
				description: t.description ?? '',
			}))
		: [];
	return {
		__resolveType: 'site/sections/SearchResult.tsx',
		filterSetup: [],
		floatingControls: true,
		renderModalBuy: true,
		renderModalSimilars: true,
		searchProps,
		sectionProps: DEFAULT_MARGINS,
		titlesSEOPLPs,
	};
}

function tBreadcrumbs(sec: Rec, pagePath: string): Rec {
	const items = (Array.isArray(sec.items) ? (sec.items as Rec[]) : []).map((it) => ({
		label: it.text ?? it.label ?? '',
		url: (it.link as string) ?? pagePath,
	}));
	return {
		__resolveType: 'site/sections/StaticBreadcrumb.tsx',
		hideHome: false,
		items,
		sectionProps: {
			desktop: { marginTop: '0px', marginBottom: '32px' },
			mobile: { marginTop: '0px', marginBottom: '16px' },
		},
	};
}

function tDescriptionSEOPLP(sec: Rec): Rec {
	const descriptionsSEOPLPs = (Array.isArray(sec.descriptionsSEOPLPs) ? (sec.descriptionsSEOPLPs as Rec[]) : []).map(
		(d) => ({ description: d.description ?? '', matcherConfig: matcherConfig(d.matcher) }),
	);
	return { __resolveType: 'site/sections/DescriptionSEOPLP.tsx', descriptionsSEOPLPs, sectionProps: DEFAULT_MARGINS };
}

function tSuggestionsPLP(sec: Rec): Rec {
	const groups = (Array.isArray(sec.groups) ? (sec.groups as Rec[]) : []).map((g) => ({
		matcherConfig: matcherConfig(g.matcher),
		suggestions: (Array.isArray(g.suggestions) ? (g.suggestions as Rec[]) : []).map((s) => ({
			href: s.href ?? '*',
			title: s.title ?? '',
		})),
	}));
	return { __resolveType: 'site/sections/SuggestionsPLP.tsx', groups, sectionProps: DEFAULT_MARGINS };
}

function tCampaignCarouselPLP(sec: Rec): Rec {
	const banners = Array.isArray(sec.banners) ? (sec.banners as Rec[]) : [];
	const groups = banners.map((b) => {
		const rule = isRec(b.rule) ? b.rule.matcher : b.matcher;
		return {
			images: b.images ?? [],
			label: typeof rule === 'string' ? rule : '',
			matcherConfig: matcherConfig(rule),
		};
	});
	return {
		__resolveType: 'site/sections/CampaignCarouselPLP.tsx',
		groups,
		mode: '1920x350 | 570x650',
		sectionProps: DEFAULT_MARGINS,
	};
}

// leaf component name → transformer
const TRANSFORMERS: Record<string, (sec: Rec, pagePath: string) => Rec | null> = {
	Breadcrumbs: (s, p) => tBreadcrumbs(s, p),
	CampaignCarouselPLP: (s) => tCampaignCarouselPLP(s),
	DescriptionSEOPLP: (s) => tDescriptionSEOPLP(s),
	SearchResult: (s) => tSearchResult(s),
	SuggestionsPLP: (s) => tSuggestionsPLP(s),
};

const HEADER = { __resolveType: 'header', __faststoreSkipRender: true };
const FOOTER = { __resolveType: 'footer', __faststoreSkipRender: true };

const slugKey = (p: string): string => p.replace(/^\//, '').replace(/\//g, '-') || 'root';

const dropped: Record<string, number> = {};

type ConvertResult = { block: Rec; key: string } | null;

function convertPage(source: Rec, order: number): ConvertResult {
	const rawPath = typeof source.path === 'string' ? source.path : null;
	const name = typeof source.name === 'string' ? source.name : (rawPath ?? 'Página');
	if (!rawPath || !rawPath.startsWith('/')) return null;
	const sourceSections = Array.isArray(source.sections) ? (source.sections as Rec[]) : [];

	const content: Rec[] = [];
	for (const raw of sourceSections) {
		const sec = unwrapLazy(raw);
		if (!isRec(sec)) continue;
		const leaf = leafName(sec.__resolveType);
		if (!leaf) continue; // named block ref (Header - 01, Global seals, …) → dropped
		const transformer = TRANSFORMERS[leaf];
		if (!transformer) {
			dropped[leaf] = (dropped[leaf] ?? 0) + 1;
			continue;
		}
		const out = transformer(sec, rawPath);
		if (out) content.push(out);
	}

	// A landing page needs its PLP grid; without a SearchResult there is nothing to render.
	if (!content.some((s) => s.__resolveType === 'site/sections/SearchResult.tsx')) return null;

	const id = String(source.__decoId ?? order);
	const seo = { slug: rawPath, title: name, description: '' };
	const block: Rec = {
		__resolveType: 'website/pages/Page.tsx',
		name,
		path: rawPath,
		sections: [HEADER, ...content, FOOTER],
		seo,
		__settings: { seo },
		__cms: {
			source: 'lojastorra-2',
			contentType: 'landingPage',
			documentId: id,
			id,
			status: 'published',
			versionStatus: 'published',
			sourceOrder: order,
			routePrimary: true,
			originalSlug: rawPath,
		},
	};
	return { block, key: `pages-faststore-landingPage-${slugKey(rawPath)}-${id}` };
}

async function main(): Promise<void> {
	const files = (await readdir(SRC_DIR)).filter((f) => f.startsWith('pages-') && f.endsWith('.json')).sort();
	await mkdir(OUT_DIR, { recursive: true });

	const seenPaths = new Set<string>();
	let written = 0;
	let skipped = 0;
	let order = 0;

	let unparsed = 0;
	for (const file of files) {
		let source: Rec;
		try {
			source = JSON.parse(await readFile(path.join(SRC_DIR, file), 'utf8')) as Rec;
		} catch {
			unparsed++;
			continue; // some Deco blocks aren't strict JSON — skip them
		}
		// carry the numeric id from the filename (pages-<Name>-<id>.json) for a stable documentId
		const idMatch = /-(\d+)\.json$/.exec(file);
		if (idMatch) source.__decoId = idMatch[1];
		const result = convertPage(source, order);
		if (!result) {
			skipped++;
			continue;
		}
		if (seenPaths.has(result.block.path as string)) {
			skipped++;
			continue; // keep the first page for a given slug (route-primary)
		}
		seenPaths.add(result.block.path as string);
		order++;
		await writeFile(path.join(OUT_DIR, `${result.key}.json`), `${JSON.stringify(result.block, null, 2)}\n`);
		written++;
	}

	console.log(
		`lojastorra-2 import: ${written} landingPage block(s) written, ${skipped} skipped (no SearchResult / dup slug), ${unparsed} unparsable.`,
	);
	const droppedSorted = Object.entries(dropped).sort((a, b) => b[1] - a[1]);
	console.log(`dropped sections (no transformer): ${droppedSorted.length} distinct`);
	for (const [name, count] of droppedSorted.slice(0, 30)) console.log(`  ${String(count).padStart(4)}  ${name}`);
}

void main();
