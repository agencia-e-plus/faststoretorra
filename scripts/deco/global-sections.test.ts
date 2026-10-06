import { describe, expect, test } from 'bun:test';

import { createDecoCmsHandler, type DecoRuntime } from '../../src/server/deco-cms-adapter';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const runtime = require('../../src/server/vendor/deco-cms.cjs') as DecoRuntime;

const landing = (path: string, documentId: string) => ({
	__resolveType: 'website/pages/Page.tsx',
	name: path,
	path,
	__cms: { contentType: 'landingPage', documentId },
	sections: [{ __resolveType: 'site/sections/Paragraph.tsx', text: path }],
});

/**
 * The saved block `site` (`global-sections`, v7 `site/apps/site.ts`): sections prepended to
 * every page. v8 has no request-aware matchers, so the same list applies to every path; a
 * variant can still switch an entry off (`never`) or on for a period (`date`).
 */
describe('site.globalSections', () => {
	test('prepends the global sections to every page, after the variants are decided', async () => {
		const handler = createDecoCmsHandler(
			{
				revision: 'global-sections-test',
				blocks: {
					site: {
						__resolveType: 'site/apps/site.ts',
						globalSections: [
							{ __resolveType: 'site/sections/TextRow.tsx', text: 'everywhere' },
							{
								__resolveType: 'website/flags/multivariate/section.ts',
								variants: [
									{
										rule: { __resolveType: 'website/matchers/never.ts' },
										value: { __resolveType: 'site/sections/TextRow.tsx', text: 'hidden' },
									},
								],
							},
						],
					},
					'pages-a': landing('/dia-das-criancas', 'a'),
					'pages-b': landing('/infantil', 'b'),
				},
			},
			runtime,
		);
		for (const slug of ['/dia-das-criancas', '/infantil']) {
			const page = await handler.getEntryBySlug('landingPage', slug);
			expect(page?.sections.map(({ name, data }) => [name, data.text])).toEqual([
				['TextRow', 'everywhere'],
				['Paragraph', slug],
			]);
		}
	});

	test('no site block, or an empty list, adds nothing', async () => {
		const handler = createDecoCmsHandler(
			{ revision: 'no-global-sections', blocks: { 'pages-a': landing('/x', 'a') } },
			runtime,
		);
		const page = await handler.getEntryBySlug('landingPage', '/x');
		expect(page?.sections.map(({ name }) => name)).toEqual(['Paragraph']);
	});
});
