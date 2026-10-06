import { describe, expect, test } from 'bun:test';

import { createDecoCmsHandler, type DecoRuntime } from '../../src/server/deco-cms-adapter';
import { previewApiOriginForHost } from '../../src/server/deco-draft';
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
const draft = {
	...published,
	'pages-a': page('/promo', 'Promo (draft)', 'unpublished', 'promo-doc'),
	'pages-b': page('/promo-draft-only', 'Draft Only', 'brand new', 'draftonly-doc'),
};
const POINTER = 'studio.decocms.com/api/org/decofile/mcp/feature?token=tok@head1';

const textOf = (content: { sections: Array<{ data: Record<string, unknown> }> } | null) =>
	content?.sections[0].data.text;

async function handlerWith(fetchImpl: typeof fetch) {
	const handler = createDecoCmsHandler(
		{ revision: `test-${Math.random()}`, blocks: structuredClone(published) },
		runtime,
		{
			fetchImpl,
			env: {},
		},
	);
	await handler.ready;
	return handler;
}

const draftFetch = (async () =>
	({ ok: true, json: async () => structuredClone(draft) }) as Response) as unknown as typeof fetch;

const request = (url: string, cookie?: string) => ({
	url,
	headers: { get: (name: string) => (name.toLowerCase() === 'cookie' ? (cookie ?? null) : null) },
});

describe('preview API domains (SSRF gate on the draft loader)', () => {
	test('derives the fetch origin only for configured API domains', () => {
		expect(previewApiOriginForHost('studio.decocms.com')).toBe('https://studio.decocms.com');
		expect(previewApiOriginForHost('localhost:4000')).toBe('http://localhost:4000');
		// A public domain may not steer the fetch at an odd port.
		expect(previewApiOriginForHost('studio.decocms.com:8080')).toBeNull();
		// A look-alike must not pass the suffix match.
		expect(previewApiOriginForHost('evil-decocms.com')).toBeNull();
		// DECO_PREVIEW_API_DOMAINS replaces the defaults.
		expect(previewApiOriginForHost('studio.decocms.com', { DECO_PREVIEW_API_DOMAINS: '.example.com' })).toBeNull();
	});

	test('a production server never fetches a draft from its own loopback by default', () => {
		const production = { NODE_ENV: 'production' };
		expect(previewApiOriginForHost('localhost:4000', production)).toBeNull();
		expect(previewApiOriginForHost('127.0.0.1:4000', production)).toBeNull();
		expect(previewApiOriginForHost('studio.decocms.com', production)).toBe('https://studio.decocms.com');
		// Listing it explicitly still works (the parity harness's local draft stub).
		expect(
			previewApiOriginForHost('localhost:4681', { ...production, DECO_PREVIEW_API_DOMAINS: 'localhost' }),
		).toBe('http://localhost:4681');
	});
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
		expect(start).toStartWith('deco-draft=');
		const value = start!.slice('deco-draft='.length, start!.indexOf(';'));
		expect(await cms.draftPointer(request('https://torrafaststore.vtex.app/other', `deco-draft=${value}`))).toBe(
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

	test('with a draft pointer, resolves the pulled draft snapshot (edited + new pages)', async () => {
		let lastUrl = '';
		const handler = await handlerWith((async (url: string) => {
			lastUrl = url;
			return { ok: true, json: async () => structuredClone(draft) } as Response;
		}) as unknown as typeof fetch);
		const edited = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(edited?.name).toBe('Promo (draft)');
		expect(textOf(edited)).toBe('unpublished');
		// Content-addressed fetch: the pointer's path and token, plus its version as `v=`.
		expect(lastUrl).toContain('https://studio.decocms.com/api/org/decofile/mcp/feature?token=tok');
		expect(lastUrl).toContain('v=head1');

		// A page that exists only in the draft resolves under the pointer...
		const newPage = await handler.getEntryBySlug('landingPage', '/promo-draft-only', POINTER);
		expect(newPage?.name).toBe('Draft Only');
		// ...but 404s on the published view.
		expect(await handler.getEntryBySlug('landingPage', '/promo-draft-only')).toBeNull();
	});

	test('an unresolvable pointer degrades to published rather than breaking', async () => {
		const handler = await handlerWith(
			(async () => ({ ok: false, json: async () => ({}) }) as Response) as unknown as typeof fetch,
		);
		const promo = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(promo?.name).toBe('Promo (published)');
	});

	test('a pointer outside the preview API domains is never fetched', async () => {
		const handler = await handlerWith((() => {
			throw new Error('should not fetch');
		}) as unknown as typeof fetch);
		const promo = await handler.getEntryBySlug('landingPage', '/promo', 'evil.example.com/api/x?token=t@v1');
		expect(promo?.name).toBe('Promo (published)');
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
		expect(hook(nodeReq('/promo', { cookie: 'deco-draft=junk' }), nodeRes())).toBeUndefined();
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
		expect(String(res.headers['set-cookie'])).toContain('deco-draft=');
	});

	test('the draft cookie alone keeps the session previewing', async () => {
		const { cms } = await handlerWith(draftFetch);
		const hook = createPreviewHook(cms, runtime.parseDraftPointer);
		const data = hook(nodeReq('/promo', { cookie: `deco-draft=${encodeURIComponent(POINTER)}` }), nodeRes()) as {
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
