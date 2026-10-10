import { afterEach, describe, expect, test } from 'bun:test';

import { createDecoCmsHandler, type DecoRuntime } from '../../src/server/deco-cms-adapter';
import { createPreviewHook, DRAFT_TOKEN_PREFIX, draftPointerForBranch } from '../../src/server/deco-draft-next-patch';

// The vendored @decocms/blocks bundle (bun run deco:runtime): the same runtime production uses.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const runtime = require('../../src/server/vendor/deco-cms.cjs') as DecoRuntime;

const page = (path: string, name: string, text: string, documentId: string) => ({
	__resolveType: 'website/pages/Page.tsx',
	name,
	path,
	__cms: { contentType: 'landingPage', documentId },
	sections: [{ __resolveType: 'site/sections/Paragraph.tsx', text }],
});

const CMS_BLOCK = {
	__resolveType: 'cms-settings',
	preview: { hosts: ['preview.example.com', 'torrafaststore.vtex.app'] },
};

const published = {
	CMS: CMS_BLOCK,
	'pages-home': { ...page('/', 'Home', 'home', 'home-doc'), __cms: { contentType: 'home', documentId: 'home-doc' } },
	'pages-a': page('/promo', 'Promo (published)', 'live', 'promo-doc'),
};
// What the Studio's draft pointer answers: only what the branch changed against production.
const changes = {
	set: {
		'pages-a': page('/promo', 'Promo (draft)', 'unpublished', 'promo-doc'),
		'pages-b': page('/promo-draft-only', 'Draft Only', 'brand new', 'draftonly-doc'),
	},
	delete: ['pages-home'],
};
const POINTER = 'studio.decocms.com/api/org/decofile/mcp/feature/changes?token=tok@head1';

const textOf = (content: { sections: Array<{ data: Record<string, unknown> }> } | null) =>
	content?.sections[0].data.text;

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

// The SDK fetches a draft's changes with the global `fetch`.
const realFetch = globalThis.fetch;
const realDomains = process.env.DECO_PREVIEW_API_DOMAINS;
afterEach(() => {
	globalThis.fetch = realFetch;
	if (realDomains === undefined) delete process.env.DECO_PREVIEW_API_DOMAINS;
	else process.env.DECO_PREVIEW_API_DOMAINS = realDomains;
});

async function handlerWith(fetchImpl: (url: string) => Response | Promise<Response>) {
	globalThis.fetch = (async (input: RequestInfo | URL) => fetchImpl(String(input))) as typeof fetch;
	const handler = createDecoCmsHandler(
		{ revision: `test-${Math.random()}`, blocks: structuredClone(published) },
		runtime,
	);
	await handler.ready;
	return handler;
}

const draftFetch = () => json(changes);

const request = (url: string, cookie?: string) => ({
	url,
	headers: { get: (name: string) => (name.toLowerCase() === 'cookie' ? (cookie ?? null) : null) },
});

describe('preview hosts (cms.draftPointer)', () => {
	test('allows a host the CMS block lists, inside the code cap', async () => {
		const { cms } = await handlerWith(draftFetch);
		expect(await cms.draftPointer(request(`https://torrafaststore.vtex.app/promo?__draft=${POINTER}`))).toBe(
			POINTER,
		);
	});

	test('a host the CMS block lists but the code cap leaves out gets the release', async () => {
		const { cms } = await handlerWith(draftFetch);
		expect(await cms.draftPointer(request(`https://preview.example.com/promo?__draft=${POINTER}`))).toBeNull();
	});

	test('a host the cap allows but the CMS block leaves out gets the release', async () => {
		const { cms } = await handlerWith(draftFetch);
		expect(await cms.draftPointer(request(`https://faststore.lojastorra.com.br/?__draft=${POINTER}`))).toBeNull();
	});

	test('the draft cookie carries the pointer across navigation; ?__draft=off ends it anywhere', async () => {
		const { cms } = await handlerWith(draftFetch);
		const start = await cms.draftCookie(request(`https://torrafaststore.vtex.app/promo?__draft=${POINTER}`));
		expect(start).toStartWith('__deco_draft=');
		const value = start!.slice('__deco_draft='.length, start!.indexOf(';'));
		expect(await cms.draftPointer(request('https://torrafaststore.vtex.app/other', `__deco_draft=${value}`))).toBe(
			POINTER,
		);
		expect(await cms.draftCookie(request('https://elsewhere.example.com/?__draft=off'))).toContain('Max-Age=0');
	});
});

describe('adapter draft resolution', () => {
	test('without a pointer, resolves the published content', async () => {
		const handler = await handlerWith(draftFetch);
		const promo = await handler.getEntryBySlug('landingPage', '/promo');
		expect(promo?.name).toBe('Promo (published)');
		expect(textOf(promo)).toBe('live');
	});

	test('with a draft pointer, layers the branch changes over the release', async () => {
		const urls: string[] = [];
		const handler = await handlerWith((url) => {
			urls.push(url);
			return json(changes);
		});
		const edited = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(edited?.name).toBe('Promo (draft)');
		expect(textOf(edited)).toBe('unpublished');
		// The pointer's own address, with its version as `v=`.
		expect(urls).toEqual(['https://studio.decocms.com/api/org/decofile/mcp/feature/changes?token=tok&v=head1']);

		// A page that exists only in the draft resolves under the pointer...
		const newPage = await handler.getEntryBySlug('landingPage', '/promo-draft-only', POINTER);
		expect(newPage?.name).toBe('Draft Only');
		expect(newPage?.id).toBe('draftonly-doc');
		// ...but 404s on the published view.
		expect(await handler.getEntryBySlug('landingPage', '/promo-draft-only')).toBeNull();
		// A page the draft deleted is gone from the draft, not from the release.
		expect(await handler.getEntryBySlug('home', '/', POINTER)).toBeNull();
		expect((await handler.getEntryBySlug('home', '/'))?.name).toBe('Home');
		// Listing follows the draft too, and an unchanged page keeps the release's id.
		const listed = await handler.listEntries('landingPage', 'acc', 'store', POINTER);
		expect(listed.entries.map((entry) => entry.id).sort()).toEqual(['draftonly-doc', 'promo-doc']);
	});

	test('an unresolvable pointer degrades to published rather than breaking', async () => {
		const handler = await handlerWith(() => json({}, 401));
		const promo = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(promo?.name).toBe('Promo (published)');
	});

	test('a pointer outside the preview API domains is never fetched', async () => {
		const handler = await handlerWith(() => {
			throw new Error('should not fetch');
		});
		for (const pointer of [
			'evil.example.com/api/x?token=t@v1',
			'evil-decocms.com/api/x?token=t@v1',
			'studio.decocms.com.example.com/api/x?token=t@v1',
			'studio.decocms.com:8443/api/x?token=t@v1',
		]) {
			const promo = await handler.getEntryBySlug('landingPage', '/promo', pointer);
			expect(promo?.name).toBe('Promo (published)');
		}
	});

	test('a local Studio (the parity stub) is a default preview API domain, over http', async () => {
		const urls: string[] = [];
		const handler = await handlerWith((url) => {
			urls.push(url);
			return json(changes);
		});
		const edited = await handler.getEntryBySlug('landingPage', '/promo', 'localhost:4681/api/x/changes?token=t@v1');
		expect(edited?.name).toBe('Promo (draft)');
		expect(urls).toEqual(['http://localhost:4681/api/x/changes?token=t&v=v1']);
	});

	test('DECO_PREVIEW_API_DOMAINS replaces the default domains', async () => {
		process.env.DECO_PREVIEW_API_DOMAINS = '.example.com';
		const urls: string[] = [];
		const handler = await handlerWith((url) => {
			urls.push(url);
			return json(changes);
		});
		const elsewhere = await handler.getEntryBySlug('landingPage', '/promo', 'studio.example.com/api/x?token=t@v1');
		expect(elsewhere?.name).toBe('Promo (draft)');
		expect(urls).toEqual(['https://studio.example.com/api/x?token=t&v=v1']);
		const studio = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(studio?.name).toBe('Promo (published)');
		expect(urls).toHaveLength(1);
	});

	test('reads under one pointer share the draft view; a new pointer version gets its own', async () => {
		const pageWith = (name: string) => ({
			set: { 'pages-a': page('/promo', name, name, 'promo-doc') },
			delete: [],
		});
		const handler = await handlerWith((url) => json(pageWith(url.endsWith('v=head2') ? 'Promo v2' : 'Promo v1')));
		const v1 = POINTER;
		const v2 = POINTER.replace('@head1', '@head2');
		// A page load and its link prefetches, at once: one view, the same content.
		const burst = await Promise.all([1, 2, 3].map(() => handler.getEntryBySlug('landingPage', '/promo', v1)));
		expect(burst.map((entry) => entry?.name)).toEqual(['Promo v1', 'Promo v1', 'Promo v1']);
		// The Studio's next version is never answered from the shared view of the previous one.
		expect((await handler.getEntryBySlug('landingPage', '/promo', v2))?.name).toBe('Promo v2');
		expect((await handler.getEntryBySlug('landingPage', '/promo', v1))?.name).toBe('Promo v1');
	});
});

describe('draft request tokens (tryGetPreviewData patch)', () => {
	test('a branch id that is not one of the patch tokens is not a draft', async () => {
		expect(await draftPointerForBranch(undefined)).toBeUndefined();
		expect(await draftPointerForBranch('some-real-branch')).toBeUndefined();
	});

	test('an unknown or expired token reads the release', async () => {
		expect(await draftPointerForBranch(`${DRAFT_TOKEN_PREFIX}999999`)).toBeNull();
	});
});

describe('tryGetPreviewData hook (patched Next pages runtime)', () => {
	const nodeReq = (url: string, headers: Record<string, string> = {}) => ({
		url,
		headers: { host: 'torrafaststore.vtex.app', ...headers },
	});
	const nodeRes = () => {
		const headers: Record<string, unknown> = {};
		return {
			headers,
			getHeader: (name: string) => headers[name.toLowerCase()],
			setHeader: (name: string, value: unknown) => {
				headers[name.toLowerCase()] = value;
			},
		};
	};

	test('leaves a request without a draft signal to Next', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		expect(hook(nodeReq('/promo'), nodeRes())).toBeUndefined();
		expect(hook(nodeReq('/promo', { cookie: 'other=1' }), nodeRes())).toBeUndefined();
	});

	test('a value that is not a pointer is no draft signal (the static page stays cached)', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		expect(hook(nodeReq('/promo?__draft=not-a-pointer'), nodeRes())).toBeUndefined();
		expect(hook(nodeReq('/promo', { cookie: '__deco_draft=junk' }), nodeRes())).toBeUndefined();
	});

	test('?__draft= on an allowed host previews, answers the same token twice, and sets the cookie', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		const req = nodeReq(`/promo?__draft=${encodeURIComponent(POINTER)}`);
		const res = nodeRes();
		const data = hook(req, res) as { releaseId: string };
		expect(data.releaseId.startsWith(DRAFT_TOKEN_PREFIX)).toBe(true);
		// Next asks again from the renderer; it must get the same draft.
		expect(hook(req, res)).toBe(data);
		expect(await draftPointerForBranch(data.releaseId)).toBe(POINTER);
		expect(String(res.headers['set-cookie'])).toContain('__deco_draft=');
	});

	test('the draft cookie alone keeps the session previewing', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		const data = hook(nodeReq('/promo', { cookie: `__deco_draft=${encodeURIComponent(POINTER)}` }), nodeRes()) as {
			releaseId: string;
		};
		expect(await draftPointerForBranch(data.releaseId)).toBe(POINTER);
	});

	test('a host outside preview.hosts gets the release', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		const req = nodeReq(`/promo?__draft=${encodeURIComponent(POINTER)}`, { host: 'evil.example.com' });
		const data = hook(req, nodeRes()) as { releaseId: string } | undefined;
		if (data) expect(await draftPointerForBranch(data.releaseId)).toBeNull();
	});

	test('?__draft=off is left to Next (the published page)', async () => {
		const { cms } = await handlerWith(draftFetch);
		expect(
			createPreviewHook(cms, runtime.parseDraftPointer)(nodeReq('/promo?__draft=off'), nodeRes()),
		).toBeUndefined();
	});
});
