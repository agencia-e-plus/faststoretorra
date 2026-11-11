import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { isOwnDraftPointer } from '../../src/server/deco-cms-options';
import { refusesDraftsOn, rendersUncachedOn, requestLike } from '../../src/server/deco-draft-proxy';

const ROOT = path.resolve(import.meta.dir, '../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

describe('the vendored runtime (scripts/deco/build-runtime.ts)', () => {
	const bundle = read('src/server/vendor/deco-cms.cjs');

	test('carries the SDK and the block map, never content', () => {
		expect(bundle).toContain('function createCMS(');
		expect(bundle).toContain('"site/sections/Header.tsx"');
		const names = readdirSync(path.join(ROOT, '.deco/blocks')).map((file) =>
			decodeURIComponent(file.replace(/\.json$/, '')),
		);
		expect(names.length).toBeGreaterThan(300);
		for (const name of names.filter((name) => name.startsWith('pages-'))) expect(bundle).not.toContain(name);
		expect(bundle).not.toContain('/plus-size/feminino-plus-size/cardigans-e-sueteres');
	});

	test('server-renders every section whose schema defaults skipLazyLoadingSection to true', () => {
		const schema = JSON.parse(read('.deco/schema.gen.json')) as {
			schema: { definitions: Record<string, { properties?: Record<string, { default?: unknown }> }> };
		};
		const expected = Object.entries(schema.schema.definitions)
			.filter(([key, def]) => key.endsWith('@Props') && def.properties?.skipLazyLoadingSection?.default === true)
			.map(([key]) => /^site\/sections\/(.+)\.tsx$/.exec(Buffer.from(key.slice(0, -6), 'base64').toString())?.[1])
			.filter(Boolean)
			.sort();
		expect(expected.length).toBeGreaterThan(10);
		expect(JSON.parse(read('src/server/skip-lazy.generated.json'))).toEqual(expected);
		// Registered over several lines in the block map: a source-text parse used to miss them.
		for (const section of ['CampaignCarouselPLP', 'DescriptionSEOPLP', 'KonfidencyReviews', 'ThirdPartyScripts']) {
			expect(expected).toContain(section);
		}
	});

	test('every rendered section type of the block map has its FastStore section, marked for Studio', () => {
		const types = Array.from(
			read('.deco/index.ts').matchAll(/'site\/sections\/([^.']+)\.tsx'\s*,?\s*\)/g),
			(m) => m[1],
		);
		expect(types.length).toBeGreaterThan(50);
		const registry = read('src/components/index.tsx');
		const exported = registry.slice(registry.indexOf('export default'));
		// Children is where FastStore renders the page itself; the other two only nest in another section's props.
		const notRegistered = new Set(['Children', 'BannerWithButton', 'SocialMedia']);
		const renderNoMarkup = new Set(['GlobalConfig', 'ThirdPartyScripts']);
		for (const type of types) {
			if (notRegistered.has(type)) continue;
			expect(exported).toMatch(new RegExp(`\\n\\t${type}[,:]`));
			if (renderNoMarkup.has(type)) continue;
			expect(registry).toMatch(new RegExp(`withStudioMarker\\((module\\.)?${type}, '${type}'\\)`));
		}
	});
});

describe('draft hosts (src/server/deco-draft-proxy.ts)', () => {
	// What the proxy sees under `next start`: the URL names the server's bind address.
	const req = (headers: Record<string, string>, url = '/') => ({
		url: `http://0.0.0.0:3000${url}`,
		headers: new Headers(headers),
	});

	test('the SDK sees the request on its raw Host, never X-Forwarded-Host', () => {
		const request = requestLike(
			req(
				{
					host: 'shop.example.com',
					'x-forwarded-host': 'torrafaststore.vtex.app',
					'x-forwarded-proto': 'https',
				},
				'/p?__draft=x',
			),
		);
		expect(request.url).toBe('https://shop.example.com/p?__draft=x');
		expect(request.headers.get('X-Forwarded-Host')).toBe('torrafaststore.vtex.app');
	});

	test('production names refuse drafts wherever they appear', () => {
		expect(refusesDraftsOn(req({ host: 'www.lojastorra.com.br' }))).toBe(true);
		expect(
			refusesDraftsOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'www.lojastorra.com.br' })),
		).toBe(true);
		expect(
			refusesDraftsOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'a.b, lojastorra.com.br' })),
		).toBe(true);
		// Spellings of the same name, and names that can't be read, refuse too.
		expect(refusesDraftsOn(req({ host: 'www.lojastorra.com.br.' }))).toBe(true);
		expect(refusesDraftsOn(req({ host: 'WWW.LOJASTORRA.COM.BR:443' }))).toBe(true);
		expect(refusesDraftsOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'not a host' }))).toBe(true);
		expect(refusesDraftsOn(req({ host: 'torrafaststore.vtex.app' }))).toBe(false);
		expect(refusesDraftsOn(req({ host: 'localhost:3000' }))).toBe(false);
	});

	test('only requests routed by *.vtex.app names alone render uncached', () => {
		expect(rendersUncachedOn(req({ host: 'torrafaststore.vtex.app' }))).toBe(true);
		expect(rendersUncachedOn(req({ host: 'sfj-1a2b3c--torrafaststore.preview.vtex.app' }))).toBe(true);
		expect(
			rendersUncachedOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'torrafaststore.vtex.app' })),
		).toBe(true);
		// www arrives through torrafaststore.vtex.app with its own name forwarded: cached.
		expect(
			rendersUncachedOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'www.lojastorra.com.br' })),
		).toBe(false);
		expect(rendersUncachedOn(req({ host: 'torrafaststore.vtex.app', origin: 'https://evil.example.com' }))).toBe(
			false,
		);
		expect(rendersUncachedOn(req({ host: 'torrafaststore.vtex.app', 'x-forwarded-host': 'not a host' }))).toBe(
			false,
		);
		expect(rendersUncachedOn(req({ host: 'evilvtex.app' }))).toBe(false);
		expect(rendersUncachedOn(req({ host: 'localhost:3000' }))).toBe(false);
		expect(rendersUncachedOn(req({}))).toBe(false);
	});
});

describe('own-site draft pointers (src/server/deco-cms-options.ts)', () => {
	const runtime = require('../../src/server/vendor/deco-cms.cjs') as {
		parseDraftPointer(raw: string): unknown;
		isRevisionId(raw: string): boolean;
	};
	const own = (path: string) => isOwnDraftPointer(`delivery.decocms.com${path}@v1`, runtime);

	test("a draft of this site's Studio folder passes, and so does a revision of its release", () => {
		expect(own('/sites/faststoretorra/drafts/my-draft/index.json')).toBe(true);
		// The SDK reads a revision id from this site's own `revisions/` folder.
		expect(isOwnDraftPointer('aa159c9879fd-da18a8b1-181f-7116-8b52-f8745d0b8d9e', runtime)).toBe(true);
		expect(isOwnDraftPointer('not-a-revision', runtime)).toBe(false);
	});

	test('another site, or a path that climbs out of the drafts folder, never passes', () => {
		expect(own('/sites/someone-else/drafts/x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/../../othersite/drafts/x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/x/../../../othersite/drafts/x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/%2e%2e/%2e%2e/othersite/drafts/x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/%252e%252e/x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/x%2f..%2f..%2fothersite/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/./x/index.json')).toBe(false);
		expect(own('/sites/faststoretorra/drafts/')).toBe(false);
		expect(own('/sites/faststoretorra-evil/drafts/x/index.json')).toBe(false);
	});
});
