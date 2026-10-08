import { beforeAll, describe, expect, test } from 'bun:test';
import ClientCP from '@vtex/client-cp';

import {
	getDecoCmsAdapterStats,
	installDecoCmsAdapter,
	reloadDecoCmsBlocks,
	setClusterNameResolver,
} from '../../src/server/deco-cms-adapter';

// `require`, like the adapter: Bun hands an ESM-imported JSON module to a later `require` as a
// module namespace, which @decocms/blocks (rightly) refuses as content.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const blocksGen = require('../../src/server/vendor/deco-blocks.json') as Record<string, unknown>;

const ACCOUNT = 'torrafaststore';

// Created BEFORE installDecoCmsAdapter patches ClientCP.prototype, to prove the
// patch applies retroactively to instances @faststore/core built at import time.
const clientCreatedBeforePatch = new ClientCP({ tenant: ACCOUNT });

const params = (contentType: string, extra: Record<string, string> = {}) => ({
	accountName: ACCOUNT,
	storeId: ACCOUNT,
	contentType,
	...extra,
});

// Mirror @faststore/core's ContentService flow for a singleton content type:
// list entries, then fetch the first entry's data by id.
async function firstEntry(contentType: string) {
	const { entries } = await clientCreatedBeforePatch.listEntries(params(contentType));
	return clientCreatedBeforePatch.getEntry(params(contentType, { entryId: entries[0].id }));
}

beforeAll(() => {
	installDecoCmsAdapter();
	// Keep cluster synthesis offline: a real collection returns a name; id `1` does not
	// (mirrors Intelligent Search's empty breadcrumb for unknown clusters).
	setClusterNameResolver(async (clusterId) => (clusterId === '1' ? null : `Coleção ${clusterId}`));
});

describe('Deco-backed FastStore Content Platform adapter', () => {
	test('keeps shared header and footer references out of page content but present in the global entry', async () => {
		const blocks = blocksGen as Record<
			string,
			{ path?: string; sections?: Array<{ __resolveType?: string; __faststoreSkipRender?: boolean }> }
		>;
		const home = Object.values(blocks).find((block) => block.path === '/');
		const pages = Object.entries(blocks).filter(([key]) => key.startsWith('pages-'));

		expect(pages).toHaveLength(281);
		// Every page but four (the Cashback landing and the three account iframe pages) lists the
		// shared header and footer in its block tree.
		const withShell = pages.filter(
			([, page]) =>
				page.sections?.some(({ __resolveType }) => __resolveType === 'header') &&
				page.sections?.some(({ __resolveType }) => __resolveType === 'footer'),
		);
		expect(withShell).toHaveLength(276);

		expect(home?.sections?.[0]).toEqual({
			__resolveType: 'header',
			__faststoreSkipRender: true,
		});
		expect(home?.sections?.at(-1)).toEqual({
			__resolveType: 'footer',
			__faststoreSkipRender: true,
		});

		// The Data Plane entry for `home` must not carry the shared header/footer as page
		// content — FastStore renders those from the global shell.
		const homePage = await firstEntry('home');
		expect(homePage.sections.map(({ name }) => name)).not.toContain('Header');
		expect(homePage.sections.map(({ name }) => name)).not.toContain('Footer');

		// ...while the global entry is exactly where they live.
		const globalPage = await firstEntry('globalSections');
		expect(globalPage.sections.map(({ name }) => name)).toContain('Header');
		expect(globalPage.sections.map(({ name }) => name)).toContain('Footer');
	});

	test('patches ClientCP instances created before installation and resolves the home entry', async () => {
		const home = await clientCreatedBeforePatch.listEntries(params('home'));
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
			'PersonalizedShelf',
			'BannerNewsCarrousel',
			'KonfidencyReviews',
			'Newsletter',
		]);
		// Every rendered section carries `$componentKey` so RenderSections can resolve it.
		expect(homePage.sections.every(({ $componentKey, name }) => $componentKey === name)).toBe(true);
		// Schema default for skipLazyLoadingSection is applied when the Deco block omits the prop
		// (Benefits on home has no flag in `.deco/blocks`, but schema default is true).
		const benefits = homePage.sections.find(({ name }) => name === 'Benefits');
		expect(benefits?.data.skipLazyLoadingSection).toBe(true);
		expect(getDecoCmsAdapterStats().clientCalls).toBeGreaterThan(0);
	});

	test('lists every imported landing page and resolves a specific one by slug', async () => {
		const all = await clientCreatedBeforePatch.listEntries(params('landingPage'));
		expect(all.totalItems).toBe(272);

		const page = await clientCreatedBeforePatch.getEntryBySlug(
			params('landingPage', { slug: '/tendencia-acessorios' }),
		);
		expect(page.name).toBe('Tendência Acessórios');
	});

	test('synthesizes a cluster PLP for a bare numeric slug (legacy VTEX product-cluster URL)', async () => {
		// `/5843?map=productClusterIds` has no CMS page; the adapter renders a cluster PLP so the
		// legacy "Ver tudo" / indexed URLs work instead of 404ing.
		const page = await clientCreatedBeforePatch.getEntryBySlug(params('landingPage', { slug: '/5843' }));

		expect(page.name).toBe('Coleção 5843');
		expect(page.settings.seo).toEqual({ slug: '/5843', title: 'Coleção 5843' });
		const searchResult = page.sections.find(({ name }: { name: string }) => name === 'SearchResult');
		expect(searchResult).toBeDefined();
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
			const page = await clientCreatedBeforePatch.getEntryBySlug(params('landingPage', { slug: '/1234' }));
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
			await expect(
				clientCreatedBeforePatch.getEntryBySlug(params('landingPage', { slug: '/1234' })),
			).rejects.toThrow();
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
	});

	test('does not synthesize a cluster PLP for a numeric slug that is not a VTEX collection', async () => {
		await expect(clientCreatedBeforePatch.getEntryBySlug(params('landingPage', { slug: '/1' }))).rejects.toThrow();
	});

	test('does not synthesize a cluster PLP for an unknown non-numeric slug (stays a 404)', async () => {
		await expect(
			clientCreatedBeforePatch.getEntryBySlug(params('landingPage', { slug: '/this-slug-does-not-exist' })),
		).rejects.toThrow();
	});

	test('injects a NoIndex section when the page SEO sets noIndexing', async () => {
		const blocks = blocksGen as Record<string, { path?: string; __settings?: Record<string, unknown> }>;
		const homeKey = Object.keys(blocks).find((key) => key.startsWith('pages-') && blocks[key]?.path === '/');
		expect(homeKey).toBeDefined();

		// Baseline: a normally-indexed page carries no NoIndex section.
		const before = await firstEntry('home');
		expect(before.sections.map(({ name }) => name)).not.toContain('NoIndex');

		const edited = structuredClone(blocks);
		edited[homeKey!].__settings = { seo: { noIndexing: true } };
		reloadDecoCmsBlocks(edited);
		try {
			const after = await firstEntry('home');
			const noIndex = after.sections.find(({ name }: { name: string }) => name === 'NoIndex');
			expect(noIndex).toBeDefined();
			expect(noIndex.$componentKey).toBe('NoIndex');
			// Forced into SSR so the robots meta lands in the initial HTML (crawlers
			// never run the deferred, client-only render).
			expect(noIndex.data.skipLazyLoadingSection).toBe(true);
		} finally {
			// Restore the original decofile so ordering-sensitive tests are unaffected.
			reloadDecoCmsBlocks(blocks);
		}

		// Restored: flag gone, no NoIndex section.
		const restored = await firstEntry('home');
		expect(restored.sections.map(({ name }) => name)).not.toContain('NoIndex');
	});

	test('an edit in the SEO form (`seo`) wins over the imported `__settings.seo`', async () => {
		const blocks = blocksGen as Record<
			string,
			{ path?: string; seo?: Record<string, unknown>; __settings?: Record<string, unknown> }
		>;
		const homeKey = Object.keys(blocks).find((key) => key.startsWith('pages-') && blocks[key]?.path === '/');
		expect(blocks[homeKey!].__settings).toBeDefined();

		const edited = structuredClone(blocks);
		edited[homeKey!].seo = { ...(edited[homeKey!].seo ?? {}), title: 'Edited in the SEO form' };
		reloadDecoCmsBlocks(edited);
		try {
			const after = await firstEntry('home');
			expect(after.settings.seo.title).toBe('Edited in the SEO form');
			// Imported fields the form doesn't carry are kept, and the slug still mirrors the path.
			expect(after.settings.seo.slug).toBe('/');
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
	});

	test('a template page keeps its type when a save drops the undeclared `__cms`', async () => {
		const blocks = blocksGen as Record<string, { path?: string; __cms?: unknown }>;
		const plpKey = Object.keys(blocks).find((key) => blocks[key]?.path?.startsWith('/__faststore-cms/plp/'));
		expect(plpKey).toBeDefined();
		const before = await firstEntry('plp');

		const edited = structuredClone(blocks);
		delete edited[plpKey!].__cms;
		reloadDecoCmsBlocks(edited);
		try {
			const after = await firstEntry('plp');
			expect(after.sections.map(({ name }: { name: string }) => name)).toEqual(
				before.sections.map(({ name }: { name: string }) => name),
			);
		} finally {
			reloadDecoCmsBlocks(blocks);
		}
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
			// Restore the original decofile so ordering-sensitive tests are unaffected.
			reloadDecoCmsBlocks(blocks);
		}

		const restored = await firstEntry('home');
		expect(restored.name).toBe(originalName);
	});
});
