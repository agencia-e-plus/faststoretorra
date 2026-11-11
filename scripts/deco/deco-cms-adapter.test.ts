import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import ClientCP from '@vtex/client-cp';

import { releaseFromBlocks, serveDelivery, type Delivery } from './delivery-fixture';

// The storefront reads its content from the delivery CDN at runtime. Here the CDN is the local
// fixture serving `.deco/blocks` as a release, through the SDK's test-only delivery origin.
const DELIVERY_ORIGIN = Symbol.for('decocms.blocks.test.deliveryOrigin');
const ACCOUNT = 'torrafaststore';
const HOME = 'pages-faststore-home-home-ab072d36-5535-4550-a280-2ab71c5a2e3b';
const GLOBAL_SECTIONS = 'pages-faststore-globalSections-global-sections-f992a291-e385-419f-84f2-4c1a933ab4c6';

type Section = { $componentKey: string; data: Record<string, any>; name: string };
type Page = { id: string; name: string; sections: Section[]; settings: Record<string, any> };
type Index = { blocks: Record<string, { version: string; meta?: { type?: string; path?: string; refs?: string[] } }> };

let delivery: Delivery;
let index: Index;
let adapter: typeof import('../../src/server/deco-cms-adapter');
let redirects: typeof import('../../src/server/deco-redirects');
let client: InstanceType<typeof ClientCP>;
/** Requests the cold start and the first home render made, before any other test ran. */
let coldStart: string[] = [];
let redirectAfterFirstRead: unknown = null;
/** Block bodies (`<hash>.json`) the CDN fixture answers 404 for, as a failing edge would. */
const failing = new Set<string>();

const params = (contentType: string, extra: Record<string, string> = {}) => ({
	accountName: ACCOUNT,
	storeId: ACCOUNT,
	contentType,
	...extra,
});

// @faststore/core's ContentService flow for a singleton content type: list the entries, then
// fetch the first one's data by id.
async function firstEntry(contentType: string, extra: Record<string, string> = {}): Promise<Page> {
	const { entries } = await client.listEntries(params(contentType, extra));
	return client.getEntry(params(contentType, { ...extra, entryId: entries[0].id })) as Promise<Page>;
}

/** The block names a page needs: itself and every block it references, transitively (the index's `refs`). */
function closure(...roots: string[]): Set<string> {
	const seen = new Set<string>();
	const walk = (name: string) => {
		if (seen.has(name) || !index.blocks[name]) return;
		seen.add(name);
		for (const ref of index.blocks[name].meta?.refs ?? []) walk(ref);
	};
	roots.forEach(walk);
	return seen;
}

const hashesOf = (names: Set<string>) => new Set(Array.from(names, (name) => index.blocks[name].version));
const fetchedBlocks = (requests: string[]) =>
	requests
		.filter((request) => request.includes('/blocks/'))
		.map((request) => request.split('/').pop()!.replace('.json', ''));

beforeAll(async () => {
	const release = await releaseFromBlocks();
	index = JSON.parse(release.latest);
	// The Redirects body arrives late, as from a slow CDN edge: the first page read must still wait.
	const redirectsBody = `/blocks/${index.blocks.Redirects.version}.json`;
	delivery = serveDelivery(release, {
		delayMs: (pathname) => (pathname.endsWith(redirectsBody) ? 400 : 0),
		fail: (pathname) => (failing.has(pathname.split('/').pop()!) ? 404 : undefined),
	});
	(globalThis as Record<symbol, unknown>)[DELIVERY_ORIGIN] = delivery.origin;
	// Created BEFORE the adapter patches ClientCP.prototype, to prove the patch applies to instances
	// @faststore/core built at import time.
	client = new ClientCP({ tenant: ACCOUNT });
	adapter = await import('../../src/server/deco-cms-adapter');
	redirects = await import('../../src/server/deco-redirects');
	adapter.installDecoCmsAdapter();
	await firstEntry('globalSections');
	// FastStore calls its (synchronous) redirect matcher right after a page's first content reads.
	redirectAfterFirstRead = redirects.matchRedirect('/lar');
	await firstEntry('home');
	await redirects.redirectsSettled();
	coldStart = [...delivery.requests];
	// Keep cluster synthesis offline: a real collection returns a name; id `1` does not.
	adapter.setClusterNameResolver(async (clusterId) => (clusterId === '1' ? null : `Coleção ${clusterId}`));
});

afterAll(() => {
	delivery?.stop();
	delete (globalThis as Record<symbol, unknown>)[DELIVERY_ORIGIN];
});

describe('the CMS fetch budget', () => {
	test('a cold start and the first home render read the index once and only the blocks they need', () => {
		expect(coldStart.filter((request) => request.endsWith('/latest.json'))).toHaveLength(1);
		// The SDK's own first-use check of the index, conditional (a 304 while nothing was published).
		expect(
			coldStart.filter((request) => request.endsWith('/latest.json (conditional)')).length,
		).toBeLessThanOrEqual(1);
		const needed = hashesOf(closure(HOME, GLOBAL_SECTIONS, 'site', 'Redirects'));
		const fetched = fetchedBlocks(coldStart);
		expect(new Set(fetched).size).toBe(fetched.length); // each body once
		for (const hash of fetched) expect(needed.has(hash)).toBe(true);
		// Never every block: the release has 318.
		expect(fetched.length).toBeLessThan(Object.keys(index.blocks).length / 4);
		expect(coldStart.every((request) => request.includes('/latest.json') || request.includes('/blocks/'))).toBe(
			true,
		);
	});

	test('rendering the home page again reads nothing', async () => {
		const before = delivery.requests.length;
		await firstEntry('home');
		await firstEntry('globalSections');
		expect(delivery.requests.slice(before)).toEqual([]);
	});

	test('a landing page reads only its own blocks', async () => {
		const before = delivery.requests.length;
		await client.getEntryBySlug(params('landingPage', { slug: '/tendencia-acessorios' }));
		const name = Object.keys(index.blocks).find((key) => index.blocks[key].meta?.path === '/tendencia-acessorios')!;
		const allowed = hashesOf(closure(name));
		for (const hash of fetchedBlocks(delivery.requests.slice(before))) expect(allowed.has(hash)).toBe(true);
		expect(delivery.requests.slice(before).some((request) => request.endsWith('/latest.json'))).toBe(false);
	});

	test('a PLP and a PDP read only their template and the blocks it references', async () => {
		for (const contentType of ['plp', 'pdp']) {
			const before = delivery.requests.length;
			const templates = Object.keys(index.blocks).filter((key) =>
				index.blocks[key].meta?.path?.startsWith(`/__faststore-cms/${contentType}/`),
			);
			expect(templates.length).toBeGreaterThan(0);
			await firstEntry(contentType, contentType === 'plp' ? { slug: '/masculino' } : {});
			const read = delivery.requests.slice(before);
			const fetched = fetchedBlocks(read);
			expect(fetched.length).toBeGreaterThan(0);
			const allowed = hashesOf(closure(...templates));
			for (const hash of fetched) expect(allowed.has(hash)).toBe(true);
			expect(read.some((request) => request.endsWith('/latest.json'))).toBe(false);
			// Rendering it again reads nothing.
			const again = delivery.requests.length;
			await firstEntry(contentType, contentType === 'plp' ? { slug: '/feminino' } : {});
			expect(delivery.requests.slice(again)).toEqual([]);
		}
	});

	test('the store code never lists blocks (client.list() is gone in v8)', () => {
		const roots = ['src/server', 'src/redirects', 'src/components/deco'].map((dir) =>
			path.resolve(import.meta.dir, '../..', dir),
		);
		const files = roots.flatMap((dir) =>
			readdirSync(dir, { recursive: true, withFileTypes: true })
				.filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
				.map((entry) => path.join(entry.parentPath, entry.name)),
		);
		expect(files.length).toBeGreaterThan(5);
		// Comments first: they may name the removed API.
		const code = (file: string) =>
			readFileSync(file, 'utf8')
				.replace(/\/\*[\s\S]*?\*\//g, '')
				.replace(/(^|[^:])\/\/.*$/gm, '$1');
		for (const file of files) expect(code(file)).not.toMatch(/\.list\(/);
		// The scan sees code: the adapter's reads are there.
		expect(code(path.resolve(import.meta.dir, '../../src/server/deco-cms-adapter.ts'))).toMatch(/\.entries\(\)/);
	});
});

describe('Deco-backed FastStore Content Platform adapter', () => {
	test('keeps the shared header and footer out of page content but in the global sections', async () => {
		const home = await firstEntry('home');
		expect(home.sections.map(({ name }) => name)).not.toContain('Header');
		expect(home.sections.map(({ name }) => name)).not.toContain('Footer');

		const global = await firstEntry('globalSections');
		expect(global.sections.map(({ name }) => name)).toEqual([
			'GlobalConfig',
			'ThirdPartyScripts',
			'CodePlayer',
			'Header',
			'Children',
			'Footer',
			'DecoStudio',
		]);
		expect(global.sections.at(-1)?.data.site).toBe('faststoretorra');
	});

	test('resolves the home entry into FastStore sections, schema defaults applied', async () => {
		const { entries } = await client.listEntries(params('home'));
		expect(entries).toHaveLength(1);
		const home = await firstEntry('home');
		// The two `never` variants (a BannerSlider and a BannerShelf) render nothing, as on v7.
		expect(home.sections.map(({ name }) => name)).toEqual([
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
		expect(home.sections.every(({ $componentKey, name }) => $componentKey === name)).toBe(true);
		// Benefits on home saves no flag; its schema default is true.
		expect(home.sections.find(({ name }) => name === 'Benefits')?.data.skipLazyLoadingSection).toBe(true);
		// An explicit false in content wins.
		expect(home.sections.find(({ name }) => name === 'ProductShelf')?.data.skipLazyLoadingSection).toBe(false);
	});

	test('lists the landing pages from the index and resolves one by slug', async () => {
		const all = await client.listEntries(params('landingPage'));
		const landingPages = Object.values(index.blocks).filter(
			({ meta }) =>
				meta?.type === 'website/pages/Page.tsx' &&
				meta.path !== '/' &&
				!meta.path?.startsWith('/__faststore-cms/'),
		);
		expect(all.entries).toHaveLength(landingPages.length);
		const page = (await client.getEntryBySlug(params('landingPage', { slug: '/tendencia-acessorios' }))) as Page;
		expect(page.name).toBe('Tendência Acessórios');
		expect(page.settings.seo.slug).toBe('/tendencia-acessorios');
	});

	test('trims the PLP SEO texts to the ones matching the requested category', async () => {
		const plp = (await firstEntry('plp', { slug: '/feminino' })) as Page;
		const seo = plp.sections.find(({ name }) => name === 'DescriptionSEOPLP');
		expect(seo).toBeDefined();
		const kept = seo!.data.descriptionsSEOPLPs as Array<{
			matcherConfig?: { matchers?: Array<{ urlRegex?: string }> };
		}>;
		expect(kept.length).toBeGreaterThan(0);
		expect(kept.length).toBeLessThan(50);
	});

	test('synthesizes a cluster PLP for a bare numeric slug (legacy VTEX product-cluster URL)', async () => {
		const page = (await client.getEntryBySlug(params('landingPage', { slug: '/5843' }))) as Page;
		expect(page.name).toBe('Coleção 5843');
		expect(page.settings.seo).toEqual({ slug: '/5843', title: 'Coleção 5843' });
		const searchResult = page.sections.find(({ name }) => name === 'SearchResult');
		expect(searchResult?.data.searchProps).toEqual({
			type: 'cluster',
			clusterId: '5843',
			clusterName: 'Coleção 5843',
			first: 36,
			sort: 'release_desc',
		});
	});

	test('does not synthesize a cluster PLP for a numeric slug VTEX has no collection for', async () => {
		await expect(client.getEntryBySlug(params('landingPage', { slug: '/1' }))).rejects.toThrow('404');
	});

	test('a body the CDN fails to serve is an error, not "not found", remembered for a pause', async () => {
		adapter.setFailedReadRetryMs(300);
		const name = Object.keys(index.blocks).find((key) => index.blocks[key].meta?.path === '/barbie')!;
		const body = `${index.blocks[name].version}.json`;
		failing.add(body);
		const messageOf = async () => {
			try {
				await client.getEntryBySlug(params('landingPage', { slug: '/barbie' }));
				return '';
			} catch (error) {
				return (error as Error).message;
			}
		};
		const message = await messageOf();
		// FastStore renders (and caches) a page without content for /\b404\b/; this stays a 500.
		expect(message).toContain('content unavailable');
		expect(message).not.toMatch(/\b404\b/);
		// Asked again within the pause: answered from memory, the CDN is not asked again.
		const before = delivery.requests.length;
		expect(await messageOf()).toContain('content unavailable');
		expect(delivery.requests.slice(before).filter((request) => request.endsWith(body))).toEqual([]);
		// After it, the next call reads the body again.
		failing.clear();
		await Bun.sleep(350);
		const page = (await client.getEntryBySlug(params('landingPage', { slug: '/barbie' }))) as Page;
		expect(page.settings.seo.slug).toBe('/barbie');
		adapter.setFailedReadRetryMs();
	});

	test("a page saving its SEO as v7's SeoV2 section gets that section's fields", async () => {
		const name = Object.keys(index.blocks).find((key) => key.startsWith('pages-Cashback'))!;
		const page = (await client.getEntryBySlug(
			params('landingPage', { slug: index.blocks[name].meta!.path! }),
		)) as Page;
		expect(page.settings.seo).toEqual({ slug: index.blocks[name].meta!.path });
		expect(page.sections.length).toBeGreaterThan(0);
	});

	test('an unknown slug is a 404 FastStore turns into its not-found page', async () => {
		await expect(
			client.getEntryBySlug(params('landingPage', { slug: '/this-slug-does-not-exist' })),
		).rejects.toThrow('404');
	});
});

describe('drafts through the adapter', () => {
	const homeBody = () =>
		JSON.parse(readFileSync(path.resolve(import.meta.dir, `../../.deco/blocks/${HOME}.json`), 'utf8'));

	test('a draft pointer (the content service hands it over as branchId) renders the draft', async () => {
		const pointer = delivery.setDraft('rename-home', { [HOME]: { ...homeBody(), name: 'Home (draft)' } });
		const drafted = (await firstEntry('home', { branchId: pointer })) as Page;
		expect(drafted.name).toBe('Home (draft)');
		// The release is untouched.
		expect((await firstEntry('home')).name).toBe('Home');
	});

	test('a draft that sets noIndexing gets the NoIndex section, server-rendered', async () => {
		const body = homeBody();
		const pointer = delivery.setDraft('noindex-home', {
			[HOME]: { ...body, seo: { ...body.seo, noIndexing: true } },
		});
		const drafted = (await firstEntry('home', { branchId: pointer })) as Page;
		expect(drafted.sections[0]).toEqual({
			$componentKey: 'NoIndex',
			data: { skipLazyLoadingSection: true },
			name: 'NoIndex',
		});
		expect((await firstEntry('home')).sections.map(({ name }) => name)).not.toContain('NoIndex');
	});

	test('a draft that adds a page at a numeric slug wins over the cluster synthesis', async () => {
		const body = homeBody();
		const pointer = delivery.setDraft('numeric-landing', {
			'pages-numeric-landing-1234': { ...body, name: 'Landing 1234', path: '/1234' },
		});
		const page = (await client.getEntryBySlug(params('landingPage', { slug: '/1234', branchId: pointer }))) as Page;
		expect(page.name).toBe('Landing 1234');
		expect(page.id).not.toContain('deco-legacy-cluster');
	});

	test('a section that cannot resolve is left out and the rest of the page renders', async () => {
		const body = homeBody();
		const broken = [
			{ __resolveType: 'A deleted saved block' },
			{ __resolveType: 'site/sections/NotInThisBuild.tsx' },
		];
		const pointer = delivery.setDraft('broken-sections', {
			[HOME]: { ...body, sections: [...body.sections.slice(0, 3), ...broken, ...body.sections.slice(3)] },
		});
		const drafted = (await firstEntry('home', { branchId: pointer })) as Page;
		const release = await firstEntry('home');
		expect(drafted.sections.map(({ name }) => name)).toEqual(release.sections.map(({ name }) => name));
	});

	test('a draft of another Studio site reads the release', async () => {
		const pointer = delivery
			.setDraft('foreign', { [HOME]: { ...homeBody(), name: 'Home (foreign)' } })
			.replace('/sites/faststoretorra/', '/sites/someone-else/');
		expect((await firstEntry('home', { branchId: pointer })).name).toBe('Home');
	});

	test('a branch id that is not a draft pointer reads the release', async () => {
		expect((await firstEntry('home', { branchId: 'main' })).name).toBe('Home');
	});

	test('a draft that cannot be read renders the release', async () => {
		const missing = `127.0.0.1:${delivery.port}/sites/faststoretorra/drafts/gone/index.json@v1`;
		expect((await firstEntry('home', { branchId: missing })).name).toBe('Home');
	});
});

describe('redirects from the release', () => {
	test('are held by the time a cold process finishes its first content read', () => {
		expect(redirectAfterFirstRead).toEqual({ destination: '/casa', permanent: true });
	});

	test('match on the pathname, with v7 status semantics', () => {
		// A folded v7 redirect block and a row of the spreadsheet.
		expect(redirects.matchRedirect('/plus-size/feminino/cardigans-e-sueteres')).toEqual({
			destination: '/plus-size/feminino-plus-size/cardigans-e-sueteres',
			permanent: true,
		});
		expect(redirects.matchRedirect('/lar')).toEqual({ destination: '/casa', permanent: true });
		// A trailing-slash spelling reaches the same rule.
		expect(redirects.matchRedirect('/lar/')).toEqual({ destination: '/casa', permanent: true });
		expect(redirects.matchRedirect('/exemplo')).toEqual({
			destination: 'https://www.google.com',
			permanent: false,
		});
		expect(redirects.matchRedirect('/feminino')).toBeNull();
	});

	test('the FastStore matcher answers from them', async () => {
		const { matcher } = await import('../../src/redirects');
		expect(matcher({ pathname: '/lar' })).toEqual({ destination: '/casa', permanent: true });
		expect(matcher({ pathname: '/tendencia-acessorios' })).toBeNull();
	});
});

// Last: it publishes a new release, which every later read would see.
describe('a new release', () => {
	test('is read once, and only its changed bodies are fetched', async () => {
		const body = JSON.parse(readFileSync(path.resolve(import.meta.dir, `../../.deco/blocks/${HOME}.json`), 'utf8'));
		await firstEntry('home');
		const next = await releaseFromBlocks({ sequence: 2, changes: { [HOME]: { ...body, name: 'Home (v2)' } } });
		delivery.setRelease(next);
		const before = delivery.requests.length;
		// What the SDK's background check does every minute.
		await (await import('../../src/server/deco-cms')).decoCms().update();
		const home = await firstEntry('home');
		const global = await firstEntry('globalSections');
		expect(home.name).toBe('Home (v2)');
		expect(global.sections.map(({ name }) => name)).toContain('Header');
		const read = delivery.requests.slice(before);
		expect(read.filter((request) => request.includes('/latest.json'))).toHaveLength(1);
		// Only the changed page: the header, footer, site and the rest are held by hash.
		const changed = JSON.parse(next.latest).blocks[HOME].version;
		expect(fetchedBlocks(read)).toEqual([changed]);
		expect(redirects.matchRedirect('/lar')).toEqual({ destination: '/casa', permanent: true });
	});
});
