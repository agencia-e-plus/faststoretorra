/**
 * Re-runnable import from VTEX FastStore Headless CMS to `.deco/blocks`.
 *
 * Every source document receives a unique, ID-backed block key. This is
 * deliberately independent from its SEO slug: production currently contains
 * both a slugless landing page and a duplicated slug, and neither may be
 * silently skipped or overwritten.
 */
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import draftToHtml from 'draftjs-to-html';

import { checkCleanSectionData } from './check-clean';

export const CONTENT_TYPES = [
	'home',
	'plp',
	'pdp',
	'search',
	'globalSections',
	'globalHeaderSections',
	'globalFooterSections',
	'404',
	'500',
	'login',
	'landingPage',
] as const;

type ContentType = (typeof CONTENT_TYPES)[number];

type CmsSection = {
	data?: Record<string, unknown>;
	id?: string;
	name: string;
};

export type CmsDocument = {
	id: string;
	name: string;
	sections?: CmsSection[];
	settings?: Record<string, unknown> & { seo?: { slug?: string } };
	status?: string;
	type: string;
	versionId?: string;
	versionStatus?: string;
};

type DraftBackup = {
	path: string;
	value: string;
};

type ImportContext = {
	contentType: ContentType;
	document: CmsDocument;
	sourceOrder: number;
	slugCounts: Map<string, number>;
};

const DEFAULT_TENANT = 'torrafaststore';
const DEFAULT_WORKSPACE = 'master';
const OUT_DIR = '.deco/blocks';
const STAGING_DIR = '.deco/.blocks-import';

/**
 * The live CMS has two documents for this route. Requiring an explicit choice
 * prevents API ordering from deciding which page visitors receive. Both source
 * documents are still imported and remain editable in Deco.
 */
const PRIMARY_LANDING_PAGE_BY_SLUG: Record<string, string> = {
	'/tendencia-acessorios': 'b5d07291-3ed0-4686-9e7f-758159458a9d',
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isRawDraftContent(value: unknown): value is Parameters<typeof draftToHtml>[0] {
	return isRecord(value) && Array.isArray(value.blocks) && isRecord(value.entityMap);
}

export function convertDraftValues(value: unknown, backups: DraftBackup[], fieldPath = ''): unknown {
	if (typeof value === 'string' && value.trimStart().startsWith('{')) {
		try {
			const parsed = JSON.parse(value) as unknown;
			if (isRawDraftContent(parsed)) {
				backups.push({ path: fieldPath, value });
				return draftToHtml(parsed);
			}
		} catch {
			// A normal string beginning with "{" is not migration metadata.
		}
	}

	if (Array.isArray(value)) {
		return value.map((child, index) => convertDraftValues(child, backups, `${fieldPath}[${index}]`));
	}

	if (isRecord(value)) {
		return Object.fromEntries(
			Object.entries(value).map(([key, child]) => [
				key,
				convertDraftValues(child, backups, fieldPath ? `${fieldPath}.${key}` : key),
			]),
		);
	}

	return value;
}

function safeHint(value: string): string {
	return (
		value
			.normalize('NFKD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')
			.slice(0, 72) || 'document'
	);
}

export function blockKeyFor(contentType: string, document: CmsDocument): string {
	const slug = document.settings?.seo?.slug;
	const hint = safeHint(typeof slug === 'string' && slug !== '/' ? slug : document.name);
	return `pages-faststore-${contentType}-${hint}-${document.id}`;
}

const syntheticPath = (contentType: string, id: string) => `/__faststore-cms/${contentType}/${id}`;

function routePath({ contentType, document, slugCounts }: ImportContext): { path: string; routePrimary: boolean } {
	if (contentType === 'home') return { path: '/', routePrimary: true };

	if (contentType !== 'landingPage') {
		return { path: syntheticPath(contentType, document.id), routePrimary: true };
	}

	const slug = document.settings?.seo?.slug;
	if (!slug) return { path: syntheticPath(contentType, document.id), routePrimary: false };
	// `/` belongs to the singleton home document. A production test landing page
	// also claims it; preserve that document without allowing it to shadow home.
	if (slug === '/') return { path: syntheticPath(contentType, document.id), routePrimary: false };

	if ((slugCounts.get(slug) ?? 0) === 1) return { path: slug, routePrimary: true };

	const primaryId = PRIMARY_LANDING_PAGE_BY_SLUG[slug];
	if (!primaryId) {
		throw new Error(`Duplicate landing-page slug ${JSON.stringify(slug)} needs an explicit primary document ID`);
	}

	const routePrimary = document.id === primaryId;
	return {
		path: routePrimary ? slug : syntheticPath(contentType, document.id),
		routePrimary,
	};
}

let convertedDraftValues = 0;

export function documentToBlock(context: ImportContext): Record<string, unknown> {
	const { contentType, document, sourceOrder } = context;
	const drafts: DraftBackup[] = [];
	const { path: pagePath, routePrimary } = routePath(context);
	const settings = structuredClone(document.settings ?? {});

	const sections = (document.sections ?? []).map((section, sectionIndex) => ({
		...checkCleanSectionData(
			section.name,
			convertDraftValues(section.data ?? {}, drafts, `sections[${sectionIndex}].data`) as Record<string, unknown>,
		),
		__resolveType: `site/sections/${section.name}.tsx`,
	}));
	convertedDraftValues += drafts.length;

	return {
		__resolveType: 'website/pages/Page.tsx',
		name: document.name,
		path: pagePath,
		sections,
		...(isRecord(settings.seo) ? { seo: settings.seo } : {}),
		__settings: settings,
		__cms: {
			source: 'faststore',
			contentType,
			documentId: document.id,
			id: document.id,
			versionId: document.versionId ?? null,
			status: document.status ?? 'published',
			versionStatus: document.versionStatus ?? 'published',
			sourceOrder,
			routePrimary,
			originalSlug: document.settings?.seo?.slug ?? null,
			sectionIds: (document.sections ?? []).map((section) => section.id ?? null),
		},
	};
}

async function fetchType(baseUrl: string, contentType: ContentType, perPage = 100): Promise<CmsDocument[]> {
	const documents: CmsDocument[] = [];

	for (let page = 1; ; page++) {
		const url = new URL(`${baseUrl}/${contentType}`);
		url.searchParams.set('page', String(page));
		url.searchParams.set('per_page', String(perPage));
		const response = await fetch(url);
		if (!response.ok) throw new Error(`${contentType} page ${page}: HTTP ${response.status}`);

		const payload = (await response.json()) as { data?: CmsDocument[]; totalItems?: number };
		const pageDocuments = payload.data ?? [];
		documents.push(...pageDocuments);
		if (documents.length >= (payload.totalItems ?? 0) || pageDocuments.length === 0) return documents;
	}
}

function slugCounts(documents: CmsDocument[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const document of documents) {
		const slug = document.settings?.seo?.slug;
		if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
	}
	return counts;
}

async function removePreviousManagedBlocks(outDir: string): Promise<void> {
	let filenames: string[] = [];
	try {
		filenames = await readdir(outDir);
	} catch {
		return;
	}

	await Promise.all(
		filenames
			.filter((filename) => filename.endsWith('.json'))
			.map(async (filename) => {
				const filePath = path.join(outDir, filename);
				try {
					const block = JSON.parse(await readFile(filePath, 'utf8')) as Record<string, unknown>;
					if (isRecord(block.__cms) && block.__cms.source === 'faststore') await rm(filePath);
				} catch {
					// Leave non-imported or invalid files alone; the Deco generator reports them.
				}
			}),
	);
}

async function main(): Promise<void> {
	// CMS stays on torrafaststore. NEXT_PUBLIC_STORE_ID is the commerce account.
	const tenant = process.env.FASTSTORE_CMS_ACCOUNT ?? DEFAULT_TENANT;
	const workspace = process.env.VTEX_WORKSPACE ?? DEFAULT_WORKSPACE;
	const baseUrl =
		process.env.FASTSTORE_CMS_BASE_URL ?? `https://${workspace}--${tenant}.myvtex.com/_v/cms/api/faststore`;
	const projectRoot = path.resolve(import.meta.dirname, '../..');
	const outDir = path.join(projectRoot, OUT_DIR);
	const stagingDir = path.join(projectRoot, STAGING_DIR);

	const fetched = await Promise.all(
		CONTENT_TYPES.map(async (contentType) => [contentType, await fetchType(baseUrl, contentType)] as const),
	);
	const byType = Object.fromEntries(fetched) as Record<ContentType, CmsDocument[]>;
	const landingSlugCounts = slugCounts(byType.landingPage);

	for (const [slug, count] of Array.from(landingSlugCounts)) {
		if (count > 1) {
			const selectedId = PRIMARY_LANDING_PAGE_BY_SLUG[slug];
			if (!selectedId || !byType.landingPage.some((document) => document.id === selectedId)) {
				throw new Error(`Duplicate slug ${JSON.stringify(slug)} has no valid primary document selection`);
			}
		}
	}

	const blocks = new Map<string, Record<string, unknown>>();
	let sourceOrder = 0;
	for (const contentType of CONTENT_TYPES) {
		for (const document of byType[contentType]) {
			const key = blockKeyFor(contentType, document);
			if (blocks.has(key)) throw new Error(`Duplicate generated block key: ${key}`);
			blocks.set(key, documentToBlock({ contentType, document, sourceOrder, slugCounts: landingSlugCounts }));
			sourceOrder++;
		}
	}

	const sourceCount = Object.values(byType).reduce((total, documents) => total + documents.length, 0);
	if (blocks.size !== sourceCount) {
		throw new Error(`Refusing partial import: ${sourceCount} documents became ${blocks.size} blocks`);
	}

	await rm(stagingDir, { force: true, recursive: true });
	await mkdir(stagingDir, { recursive: true });
	await Promise.all(
		Array.from(blocks).map(([key, block]) =>
			writeFile(path.join(stagingDir, `${encodeURIComponent(key)}.json`), `${JSON.stringify(block, null, 2)}\n`),
		),
	);

	await mkdir(outDir, { recursive: true });
	await removePreviousManagedBlocks(outDir);
	for (const filename of await readdir(stagingDir)) {
		await rename(path.join(stagingDir, filename), path.join(outDir, filename));
	}
	await rm(stagingDir, { recursive: true });

	const missingSlugs = byType.landingPage.filter((document) => !document.settings?.seo?.slug).length;
	const duplicateSlugs = Array.from(landingSlugCounts.values()).filter((count) => count > 1).length;

	console.log(`deco import: wrote ${blocks.size} FastStore CMS document(s) → ${OUT_DIR}`);
	// Studio validates published content as `deco check` does: fail here, before anything is
	// committed or published, when the import wrote content it rejects.
	const check = Bun.spawnSync(['bunx', 'deco', 'check'], { cwd: projectRoot, stdout: 'inherit', stderr: 'inherit' });
	if (check.exitCode !== 0) {
		throw new Error(
			'deco import: `deco check` rejects the imported content (it could not be published); fix it before committing',
		);
	}
	console.log(`deco import: converted ${convertedDraftValues} Draft.js value(s) to HTML`);
	console.log(
		`deco import: preserved ${missingSlugs} slugless landing page(s) and ${duplicateSlugs} duplicate slug group(s)`,
	);
}

if (import.meta.main) void main();
