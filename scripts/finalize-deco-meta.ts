import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { SectionEntry } from './generate-deco-sections';

type SectionsUnion = { anyOf?: unknown[] };

type DecoMeta = {
	manifest: {
		blocks: {
			apps: Record<string, unknown>;
			[blockType: string]: Record<string, unknown>;
		};
	};
	schema: {
		definitions: Record<string, unknown>;
		root: {
			apps: { anyOf: unknown[] };
			sections?: SectionsUnion;
			[blockType: string]: unknown;
		};
	};
};

// The blocks CLI runs with `--skip-apps` (scripts/deco/generate.ts), so the
// `site/apps/site.ts` app is never discovered. Inject it here — after every
// regenerate — so the Site settings form stays editable in the Deco CMS.
// Keep the `Props` shape in sync with src/apps/site.ts.
const SITE_APP_KEY = 'site/apps/site.ts';
const SITE_APP_SOURCE = 'src/apps/site.ts';

function base64(value: string): string {
	return Buffer.from(value).toString('base64');
}

/**
 * The `site/apps/site.ts` Props schema. `globalSections` is a section list — its
 * `items` is filled at inject time from the live `schema.root.sections` union so
 * the CMS offers the same section picker as a page editor.
 */
function siteAppPropsSchema(sectionsUnion: SectionsUnion): Record<string, unknown> {
	return {
		type: 'object',
		title: 'Site',
		properties: {
			globalSections: {
				type: 'array',
				title: 'Seções globais',
				description: 'Seções renderizadas no topo de todas as páginas da loja.',
				items: { anyOf: structuredClone(sectionsUnion.anyOf ?? []) },
			},
		},
	};
}

/** Register the `site/apps/site.ts` app in the manifest, root schema and definitions. */
export function injectSiteApp(meta: DecoMeta): void {
	const refKey = base64(SITE_APP_KEY); // block-key definition
	const propsKey = `${base64(SITE_APP_SOURCE)}@Props`; // Props definition
	const refRef = `#/definitions/${refKey}`;
	const propsRef = `#/definitions/${propsKey}`;

	meta.schema.definitions[propsKey] = siteAppPropsSchema(meta.schema.root.sections ?? {});
	meta.schema.definitions[refKey] = {
		title: SITE_APP_KEY,
		type: 'object',
		allOf: [{ $ref: propsRef }],
		required: ['__resolveType'],
		properties: {
			__resolveType: {
				type: 'string',
				enum: [SITE_APP_KEY],
				default: SITE_APP_KEY,
			},
		},
	};

	meta.manifest.blocks.apps ??= {};
	meta.manifest.blocks.apps[SITE_APP_KEY] = { $ref: refRef, namespace: 'site' };

	meta.schema.root.apps ??= { anyOf: [] };
	meta.schema.root.apps.anyOf ??= [];
	const alreadyRegistered = meta.schema.root.apps.anyOf.some(
		(entry) => typeof entry === 'object' && entry !== null && (entry as { $ref?: string }).$ref === refRef,
	);
	if (!alreadyRegistered) {
		meta.schema.root.apps.anyOf.push({ $ref: refRef, inputSchema: propsRef });
	}
}

const WIDGET_FORMATS: Record<string, string> = {
	'date-time': 'date-time',
	'draftjs-rich-text': 'rich-text',
	'image-uploader': 'image-uri',
	'media-gallery': 'image-uri',
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function widgetName(widget: unknown): string | null {
	if (typeof widget === 'string') return widget;
	if (!isRecord(widget)) return null;

	const uiWidget = widget['ui:widget'];
	return typeof uiWidget === 'string' ? uiWidget : null;
}

/** Convert FastStore UI widgets to the schema annotations Deco Studio reads. */
export function fastStoreSchemaToDeco(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(fastStoreSchemaToDeco);
	}

	if (!isRecord(value)) {
		return value;
	}

	const output: Record<string, unknown> = {};
	for (const [key, child] of Object.entries(value)) {
		if (key === 'widget') continue;
		output[key] = fastStoreSchemaToDeco(child);
	}

	const widget = widgetName(value.widget);
	if (widget) {
		const format = WIDGET_FORMATS[widget];
		if (format) output.format = format;
		else output.widget = widget;
	}

	return output;
}

function propsDefinitionKey(sectionName: string): string {
	const sourcePath = `src/sections/${sectionName}.tsx`;
	return `${Buffer.from(sourcePath).toString('base64')}@Props`;
}

async function main(): Promise<void> {
	const projectRoot = path.resolve(import.meta.dirname, '..');
	const sectionsPath = path.join(projectRoot, 'cms/faststore/sections.json');
	const coreSectionsPath = path.join(projectRoot, 'node_modules/@faststore/core/cms/faststore/sections.json');
	const metaPath = path.join(projectRoot, '.deco/meta.gen.json');
	const sections = JSON.parse(await readFile(sectionsPath, 'utf8')) as SectionEntry[];
	const coreSections = JSON.parse(await readFile(coreSectionsPath, 'utf8')) as SectionEntry[];
	const coreSectionNames = new Set(['BannerText', 'Breadcrumb', 'Children', 'EmptyState']);
	const allSections = [
		...sections.map((section) => ({ section, core: false })),
		...coreSections.filter(({ name }) => coreSectionNames.has(name)).map((section) => ({ section, core: true })),
	];
	const meta = JSON.parse(await readFile(metaPath, 'utf8')) as DecoMeta;

	const missingOurSections: string[] = [];
	const missingCoreSections: string[] = [];
	for (const { section, core } of allSections) {
		const definitionKey = propsDefinitionKey(section.name);
		if (!(definitionKey in meta.schema.definitions)) {
			(core ? missingCoreSections : missingOurSections).push(section.name);
			continue;
		}

		// Blocks CLI discovers the section and owns the manifest/reference graph.
		// Restore FastStore's canonical UI schema at the discovered Props node so
		// enum labels, anyOf titles, descriptions, defaults and widgets survive
		// the schema -> TypeScript -> schema round trip without loss.
		meta.schema.definitions[definitionKey] = fastStoreSchemaToDeco(section.schema);
	}

	// Core sections live in @faststore/core, not src/sections, so the Blocks CLI (which
	// only scans src/sections) never emits Props definitions for them — there is nothing
	// to restore, and that is expected. Warn and continue. Aborting here (as this used to)
	// left meta.gen.json as the raw Blocks CLI output, silently dropping every hand-authored
	// Mustache item title (e.g. Header menu `{{{label.text}}}`). Only a MISSING one of OUR
	// sections is a real error.
	if (missingCoreSections.length > 0) {
		console.warn(
			`deco meta: skipped ${missingCoreSections.length} core section(s) not emitted by Blocks CLI: ${missingCoreSections.join(', ')}`,
		);
	}
	if (missingOurSections.length > 0) {
		throw new Error(`Blocks CLI did not generate Props definitions for: ${missingOurSections.join(', ')}`);
	}

	injectSiteApp(meta);

	await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
	console.log(
		`deco meta: restored FastStore UI metadata for ${allSections.length} section(s) and registered ${SITE_APP_KEY} → ${metaPath}`,
	);
}

if (import.meta.main) {
	void main();
}
