import { describe, expect, test } from 'bun:test';

import { fastStoreSchemaToDeco } from './finalize-deco-meta';
import { parseComponentImports, schemaForTypeGeneration } from './generate-deco-sections';

describe('schema-derived Deco section adapters', () => {
	test('preserves CMS properties named title and description', () => {
		const translated = schemaForTypeGeneration({
			type: 'object',
			title: 'Example section',
			properties: {
				title: { type: 'string', title: 'Visible title' },
				description: { type: 'string', title: 'Visible description' },
			},
		}) as Record<string, any>;

		expect(translated.title).toBe('Props');
		expect(translated.properties.title.type).toBe('string');
		expect(translated.properties.description.type).toBe('string');
		expect(translated.properties.title.title).toBeUndefined();
		expect(translated.properties.title.description).toContain('@title Visible title');
	});

	test('keeps requiredness and enum values in the type-generation schema', () => {
		const translated = schemaForTypeGeneration({
			type: 'object',
			required: ['mode'],
			properties: {
				mode: { type: 'string', enum: ['compact', 'wide'], default: 'compact' },
			},
		}) as Record<string, any>;

		expect(translated.required).toEqual(['mode']);
		expect(translated.properties.mode.enum).toEqual(['compact', 'wide']);
		expect(translated.properties.mode.description).toContain('@default compact');
	});

	test('discovers the component import without deriving its Props', () => {
		const imports = parseComponentImports(`
			import { BannerSlider } from './sections/banner-slider';
			import { Header as StoreHeader } from './sections/header';
		`);

		expect(imports.get('BannerSlider')).toEqual({
			importedName: 'BannerSlider',
			modulePath: './sections/banner-slider',
		});
		expect(imports.get('StoreHeader')).toEqual({
			importedName: 'Header',
			modulePath: './sections/header',
		});
	});

	test('translates FastStore widgets to Deco schema annotations', () => {
		const translated = fastStoreSchemaToDeco({
			type: 'object',
			properties: {
				image: { type: 'string', widget: { 'ui:widget': 'media-gallery' } },
				body: { type: 'string', widget: { 'ui:widget': 'draftjs-rich-text' } },
				choices: { type: 'array', widget: { 'ui:widget': 'checkboxes' } },
			},
		}) as Record<string, any>;

		expect(translated.properties.image).toEqual({ type: 'string', format: 'image-uri' });
		expect(translated.properties.body).toEqual({ type: 'string', format: 'rich-text' });
		expect(translated.properties.choices).toEqual({ type: 'array', widget: 'checkboxes' });
	});
});
