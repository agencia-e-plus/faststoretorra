import { describe, expect, test } from 'bun:test';

import { blockKeyFor, convertDraftValues, documentToBlock, type CmsDocument } from './import-faststore-cms';

const rawDraft = JSON.stringify({
	blocks: [
		{
			key: 'a',
			text: 'Migrated content',
			type: 'unstyled',
			depth: 0,
			inlineStyleRanges: [],
			entityRanges: [],
			data: {},
		},
	],
	entityMap: {},
});

const document = (overrides: Partial<CmsDocument> = {}): CmsDocument => ({
	id: 'document-id',
	name: 'Example',
	type: 'landingPage',
	sections: [],
	settings: { seo: { slug: '/example' } },
	...overrides,
});

describe('FastStore CMS import', () => {
	test('converts Draft.js strings to HTML and retains the raw value', () => {
		const backups: Array<{ path: string; value: string }> = [];
		const converted = convertDraftValues({ content: rawDraft }, backups) as { content: string };

		expect(converted.content).toContain('Migrated content');
		expect(converted.content).not.toBe(rawDraft);
		expect(backups).toEqual([{ path: 'content', value: rawDraft }]);
	});

	test('uses the source document ID in block keys', () => {
		expect(blockKeyFor('landingPage', document())).toBe('pages-faststore-landingPage-example-document-id');
	});

	test('keeps a landing page claiming the home path on a synthetic path', () => {
		const block = documentToBlock({
			contentType: 'landingPage',
			document: document({ settings: { seo: { slug: '/' } } }),
			sourceOrder: 0,
			slugCounts: new Map([['/', 1]]),
		});

		expect(block.path).toBe('/__faststore-cms/landingPage/document-id');
		expect((block.__cms as { routePrimary: boolean }).routePrimary).toBeFalse();
	});
});
