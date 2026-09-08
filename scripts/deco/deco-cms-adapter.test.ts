import { beforeAll, describe, expect, test } from 'bun:test';

import blocksGen from '../../.deco/blocks.gen.json';
import { createDecoCmsHandler, setClusterNameResolver } from '../../src/server/deco-cms-adapter';

const ACCOUNT = 'torrafaststore';

const runtime = require('../../src/server/vendor/deco-cms.cjs');
const handler = createDecoCmsHandler(blocksGen, runtime);
const reloadDecoCmsBlocks = (blocks: Record<string, unknown>) => handler.reload(blocks);
const client = {
	listEntries: (input: Record<string, string>) => handler.listEntries(input.contentType, ACCOUNT, ACCOUNT),
	getEntry: async (input: Record<string, string>) => {
		const page = await handler.getEntryById(input.entryId);
		if (!page) throw new Error('Missing CMS entry');
		return page;
	},
	getEntryBySlug: async (input: Record<string, string>) => {
		const page = await handler.getEntryBySlug(input.contentType, input.slug);
		if (!page) throw new Error('Missing CMS slug');
		return page;
	},
};

const params = (contentType: string, extra: Record<string, string> = {}) => ({
	accountName: ACCOUNT,
	storeId: ACCOUNT,
	contentType,
	...extra,
});
async function firstEntry(contentType: string) {
	const { entries } = await client.listEntries(params(contentType));
	return client.getEntry(params(contentType, { entryId: entries[0].id }));
}

beforeAll(() => {
	setClusterNameResolver(async (clusterId) => (clusterId === '1' ? null : `Coleção ${clusterId}`));
});

describe('Owned Deco CMS adapter', () => {
	test('keeps shared header and footer references out of page content but present in the global entry', async () => {
		const blocks = blocksGen as Record<
			string,
			{ path?: string; sections?: Array<{ __resolveType?: string; __faststoreSkipRender?: boolean }> }
		>;
		const home = Object.values(blocks).find((block) => block.path === '/');
		const pages = Object.entries(blocks).filter(([key]) => key.startsWith('pages-'));

		expect(pages.length).toBeGreaterThan(0);
		for (const [, page] of pages) {
			expect(page.sections?.some(({ __resolveType }) => __resolveType === 'header')).toBe(true);
			expect(page.sections?.some(({ __resolveType }) => __resolveType === 'footer')).toBe(true);
		}

		expect(home?.sections?.[0]).toEqual({
			__resolveType: 'header',
			__faststoreSkipRender: true,
		});
		expect(home?.sections?.at(-1)).toEqual({
			__resolveType: 'footer',
			__faststoreSkipRender: true,
		});
		const homePage = await firstEntry('home');
		expect(homePage.sections.map(({ name }) => name)).not.toContain('Header');
		expect(homePage.sections.map(({ name }) => name)).not.toContain('Footer');
		const globalPage = await firstEntry('globalSections');
		expect(globalPage.sections.map(({ name }) => name)).toContain('Header');
		expect(globalPage.sections.map(({ name }) => name)).toContain('Footer');
	});

	test('resolves the current home entry through the owned adapter', async () => {
		const home = await client.listEntries(params('home'));
		expect(home.totalItems).toBe(1);

		const homePage = await firstEntry('home');
		expect(homePage.sections.map(({ name }) => name)).toEqual([
			'BannerSlider',
			'Benefits',
			'BannerMosaic',
			'BannerSlider',
			'BannerMosaic',
			'ProductShelf',
			'BannerSlider',
			'BannerMosaic',
			'BannerMosaic',
			'KonfidencyReviews',
			'Newsletter',
		]);
		expect(homePage.sections.every(({ $componentKey, name }) => $componentKey === name)).toBe(true);
		const benefits = homePage.sections.find(({ name }) => name === 'Benefits');
		expect(benefits?.data.skipLazyLoadingSection).toBe(true);
	});

	test('lists every imported landing page and resolves a specific one by slug', async () => {
		const all = await client.listEntries(params('landingPage'));
		const expected = Object.entries(blocksGen).filter(([key, block]) => {
			const page = block as { path?: string; __cms?: { contentType?: string } };
			return (
				key.startsWith('pages-') &&
				typeof page.path === 'string' &&
				(page.__cms?.contentType === 'landingPage' ||
					(!page.__cms?.contentType && page.path !== '/' && !page.path.startsWith('/__faststore-cms/')))
			);
		});
		expect(all.totalItems).toBe(expected.length);

		const page = await client.getEntryBySlug(params('landingPage', { slug: '/tendencia-acessorios' }));
		expect(page.name).toBe('Tendência Acessórios');
	});

	test('synthesizes a cluster PLP for a bare numeric slug (legacy VTEX product-cluster URL)', async () => {
		const page = await client.getEntryBySlug(params('landingPage', { slug: '/5843' }));

		expect(page.name).toBe('Coleção 5843');
		expect(page.settings.seo).toEqual({ slug: '/5843', title: 'Coleção 5843' });
		const searchResult = page.sections.find(({ name }: { name: string }) => name === 'SearchResult');
		expect(searchResult).toBeDefined();
		if (!searchResult) throw new Error('Missing cluster search section');
		expect(searchResult.$componentKey).toBe('SearchResult');
		expect(searchResult.data.searchProps).toEqual({
			type: 'cluster',
			clusterId: '5843',
			clusterName: 'Coleção 5843',
			first: 36,
			sort: 'release_desc',
		});
	});

	test('does not synthesize a cluster PLP when the numeric slug is already a CMS page', async () => {
		const blocks = structuredClone(blocksGen) as Record<string, { path?: string; name?: string }>;
		const sourceKey = Object.keys(blocks).find(
			(key) => key.startsWith('pages-') && blocks[key]?.path === '/tendencia-acessorios',
		);
		expect(sourceKey).toBeDefined();

		const edited = structuredClone(blocks);
		edited['pages-numeric-landing-1234'] = {
			...structuredClone(blocks[sourceKey!]),
			name: 'Landing 1234',
			path: '/1234',
		};
		reloadDecoCmsBlocks(edited);
		try {
			const page = await client.getEntryBySlug(params('landingPage', { slug: '/1234' }));
			expect(page.name).toBe('Landing 1234');
			expect(page.id).not.toContain('deco-legacy-cluster');
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
	});

	test('does not synthesize a cluster PLP when another page type already owns the numeric slug', async () => {
		const blocks = structuredClone(blocksGen) as Record<
			string,
			{ path?: string; name?: string; __cms?: { contentType?: string } }
		>;
		const sourceKey = Object.keys(blocks).find(
			(key) => key.startsWith('pages-') && blocks[key]?.path === '/tendencia-acessorios',
		);
		expect(sourceKey).toBeDefined();

		const edited = structuredClone(blocks);
		edited['pages-numeric-plp-1234'] = {
			...structuredClone(blocks[sourceKey!]),
			name: 'PLP 1234',
			path: '/1234',
			__cms: { ...blocks[sourceKey!].__cms, contentType: 'plp' },
		};
		reloadDecoCmsBlocks(edited);
		try {
			await expect(client.getEntryBySlug(params('landingPage', { slug: '/1234' }))).rejects.toThrow();
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
	});

	test('does not synthesize a cluster PLP for a numeric slug that is not a VTEX collection', async () => {
		await expect(client.getEntryBySlug(params('landingPage', { slug: '/1' }))).rejects.toThrow();
	});

	test('does not synthesize a cluster PLP for an unknown non-numeric slug (stays a 404)', async () => {
		await expect(
			client.getEntryBySlug(params('landingPage', { slug: '/this-slug-does-not-exist' })),
		).rejects.toThrow();
	});

	test('injects a NoIndex section when the page SEO sets noIndexing', async () => {
		const blocks = blocksGen as Record<string, { path?: string; __settings?: Record<string, unknown> }>;
		const homeKey = Object.keys(blocks).find((key) => key.startsWith('pages-') && blocks[key]?.path === '/');
		expect(homeKey).toBeDefined();
		const before = await firstEntry('home');
		expect(before.sections.map(({ name }) => name)).not.toContain('NoIndex');

		const edited = structuredClone(blocks);
		edited[homeKey!].__settings = { seo: { noIndexing: true } };
		reloadDecoCmsBlocks(edited);
		try {
			const after = await firstEntry('home');
			const noIndex = after.sections.find(({ name }: { name: string }) => name === 'NoIndex');
			expect(noIndex).toBeDefined();
			if (!noIndex) throw new Error('Missing no-index section');
			expect(noIndex.$componentKey).toBe('NoIndex');
			expect(noIndex.data.skipLazyLoadingSection).toBe(true);
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
		const restored = await firstEntry('home');
		expect(restored.sections.map(({ name }) => name)).not.toContain('NoIndex');
	});

	test('reflects block edits in place without reinstalling (hot reload)', async () => {
		const blocks = blocksGen as Record<string, { path?: string; name?: string }>;
		const homeKey = Object.keys(blocks).find((key) => key.startsWith('pages-') && blocks[key]?.path === '/');
		expect(homeKey).toBeDefined();

		const before = await firstEntry('home');
		const originalName = before.name;

		const edited = structuredClone(blocks);
		edited[homeKey!].name = 'Hot Reloaded Home';
		reloadDecoCmsBlocks(edited);
		try {
			const after = await firstEntry('home');
			expect(after.name).toBe('Hot Reloaded Home');
			expect(after.name).not.toBe(originalName);
		} finally {
			reloadDecoCmsBlocks(blocks);
		}

		const restored = await firstEntry('home');
		expect(restored.name).toBe(originalName);
	});
});
