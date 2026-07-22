import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { SectionEntry } from './generate-deco-sections';

type DecoMeta = {
	schema: {
		definitions: Record<string, unknown>;
	};
};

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
	const allSections = [...sections, ...coreSections.filter(({ name }) => coreSectionNames.has(name))];
	const meta = JSON.parse(await readFile(metaPath, 'utf8')) as DecoMeta;

	const missingDefinitions: string[] = [];
	for (const section of allSections) {
		const definitionKey = propsDefinitionKey(section.name);
		if (!(definitionKey in meta.schema.definitions)) {
			missingDefinitions.push(section.name);
			continue;
		}

		// Blocks CLI discovers the section and owns the manifest/reference graph.
		// Restore FastStore's canonical UI schema at the discovered Props node so
		// enum labels, anyOf titles, descriptions, defaults and widgets survive
		// the schema -> TypeScript -> schema round trip without loss.
		meta.schema.definitions[definitionKey] = fastStoreSchemaToDeco(section.schema);
	}

	if (missingDefinitions.length > 0) {
		throw new Error(`Blocks CLI did not generate Props definitions for: ${missingDefinitions.join(', ')}`);
	}

	await writeFile(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
	console.log(`deco meta: restored FastStore UI metadata for ${allSections.length} section(s) → ${metaPath}`);
}

if (import.meta.main) {
	void main();
}
