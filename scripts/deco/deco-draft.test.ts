import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

import { createDecoCmsHandler } from '../../src/server/deco-cms-adapter';
import {
	clearDraftCache,
	clearedDraftCookie,
	draftCookie,
	draftFromRequest,
	draftHostsFromHeaders,
	isDraftHostAllowed,
	isLocalDraftRequest,
	parseDraftPointer,
	previewApiOriginForHost,
	resolveDraftDecofile,
} from '../../src/server/deco-draft';

// A minimal stand-in for the vendored deco runtime: `resolveDecoPage` reads the
// block whose `path` matches, from the override (draft) when inside a
// `withBlocksOverride` scope, else the global blocks set via `setBlocks`.
function makeFakeRuntime() {
	let globalBlocks: Record<string, unknown> = {};
	let override: Record<string, unknown> | null = null;
	return {
		registerSections() {},
		setBlocks(blocks: Record<string, unknown>) {
			globalBlocks = blocks;
		},
		withBlocksOverride<T>(next: Record<string, unknown>, fn: () => T): T {
			const prev = override;
			override = next;
			try {
				return fn();
			} finally {
				override = prev;
			}
		},
		async resolveDecoPage(path: string) {
			const blocks = override ?? globalBlocks;
			const entry = Object.entries(blocks).find(
				([key, value]) =>
					key.startsWith('pages-') &&
					typeof value === 'object' &&
					value !== null &&
					(value as { path?: string }).path === path,
			);
			if (!entry) return null;
			const [blockKey, block] = entry as [string, { sections?: Array<{ __resolveType: string }> }];
			const resolvedSections = (block.sections ?? []).map((section, index) => ({
				component: section.__resolveType,
				index,
				props: { ...section },
			}));
			return { blockKey, resolvedSections };
		},
		async resolvePageSections(rawSections: unknown) {
			const list = Array.isArray(rawSections) ? rawSections : [];
			return list.map((section, index) => {
				const obj = section as { __resolveType: string };
				return { component: obj.__resolveType, index, props: { ...obj } };
			});
		},
	};
}

const page = (path: string, name: string, title: string, documentId: string) => ({
	name,
	path,
	__cms: { contentType: 'landingPage', documentId },
	sections: [{ __resolveType: 'site/sections/Hero.tsx', title }],
});

describe('parseDraftPointer', () => {
	test('parses `<host><path>@<version>`', () => {
		const p = parseDraftPointer('studio.decocms.com/api/org/decofile/mcp/main?token=abc@v123');
		expect(p).toEqual({
			host: 'studio.decocms.com',
			path: '/api/org/decofile/mcp/main?token=abc',
			version: 'v123',
		});
	});

	test('accepts a host:port authority', () => {
		expect(parseDraftPointer('localhost:4000/api/x?token=t@v1')?.host).toBe('localhost:4000');
	});

	test('rejects malformed tokens', () => {
		expect(parseDraftPointer('')).toBeNull();
		expect(parseDraftPointer('no-at-sign')).toBeNull();
		expect(parseDraftPointer('host-without-path@v1')).toBeNull();
		expect(parseDraftPointer('host/path@')).toBeNull();
		expect(parseDraftPointer('@v1')).toBeNull();
		expect(parseDraftPointer('bad host/path@v1')).toBeNull();
		// The path charset excludes `@`, so a stray one (not the version boundary) is rejected.
		expect(parseDraftPointer('host/path?token=a@b@v1')).toBeNull();
	});
});

describe('host allowlist (SSRF gate)', () => {
	test('derives the fetch origin only for configured API domains', () => {
		expect(previewApiOriginForHost('studio.decocms.com')).toBe('https://studio.decocms.com');
		expect(previewApiOriginForHost('localhost:4000')).toBe('http://localhost:4000');
		// A public domain may not steer the fetch at an odd port.
		expect(previewApiOriginForHost('studio.decocms.com:8080')).toBeNull();
		// A look-alike must not pass the suffix match.
		expect(previewApiOriginForHost('evil-decocms.com')).toBeNull();
	});

	test('the built-in hosts are allowed even with no env configured', () => {
		// Baked into the build so preview works where vtex.env is not loaded (VTEX prod runtime).
		expect(isDraftHostAllowed('torrafaststore.vtex.app', {})).toBe(true);
		expect(isDraftHostAllowed('faststore.lojastorra.com.br', {})).toBe(true);
	});

	test('isDraftHostAllowed adds DECO_ALLOWED_PREVIEW_HOSTS on top and honours the `none` kill switch', () => {
		// env ADDS to the built-ins...
		expect(isDraftHostAllowed('preview.example.com', { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' })).toBe(
			true,
		);
		// ...built-ins still allowed alongside an env value...
		expect(
			isDraftHostAllowed('faststore.lojastorra.com.br', { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' }),
		).toBe(true);
		expect(isDraftHostAllowed('other.example.com', { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' })).toBe(
			false,
		);
		// ...and `none` disables everything, built-ins included.
		expect(isDraftHostAllowed('faststore.lojastorra.com.br', { DECO_ALLOWED_PREVIEW_HOSTS: 'none' })).toBe(false);
		// A host in neither the built-ins nor the env is rejected.
		expect(isDraftHostAllowed('preview.example.com', {})).toBe(false);
	});
});

describe('draftFromRequest', () => {
	test('the `?__draft=` param wins and is flagged fromParam', () => {
		expect(draftFromRequest('/p?__draft=host/x@v1', undefined)).toEqual({
			kind: 'pointer',
			pointer: 'host/x@v1',
			fromParam: true,
		});
	});

	test('falls back to the persistence cookie for navigation', () => {
		expect(draftFromRequest('/p', `__deco_draft=${encodeURIComponent('host/x@v1')}`)).toEqual({
			kind: 'pointer',
			pointer: 'host/x@v1',
			fromParam: false,
		});
	});

	test('`?__draft=off` exits even with a cookie set', () => {
		expect(draftFromRequest('/p?__draft=off', '__deco_draft=host/x@v1')).toEqual({ kind: 'off' });
	});

	test('cookie value is octet-clean (round-trips `&`/`=` in the grant)', () => {
		const pointer = 'studio.decocms.com/api/x?token=a&b=c@v1';
		const cookie = draftCookie(pointer, true);
		const value = cookie.slice('__deco_draft='.length, cookie.indexOf(';'));
		expect(draftFromRequest('/p', `__deco_draft=${value}`)).toEqual({ kind: 'pointer', pointer, fromParam: false });
	});

	test('https cookie survives the cross-site Studio iframe; http stays same-site', () => {
		expect(draftCookie('a/b@v1', true)).toContain('SameSite=None; Secure; Partitioned');
		expect(draftCookie('a/b@v1', false)).toContain('SameSite=Lax');
		expect(draftCookie('a/b@v1', false)).not.toContain('Secure');
	});

	test('clearing repeats the attributes of the cookie it replaces', () => {
		expect(clearedDraftCookie(true)).toContain('SameSite=None; Secure; Partitioned; Max-Age=0');
		expect(clearedDraftCookie(false)).toContain('SameSite=Lax; Max-Age=0');
	});
});

describe('draft host gate', () => {
	test('the vtex.app domain is allowed without any env configuration', () => {
		expect(isDraftHostAllowed('torrafaststore.vtex.app', {})).toBe(true);
		expect(isDraftHostAllowed('evil.example.com', {})).toBe(false);
	});

	test('the kill switch still wins over the built-in hosts', () => {
		expect(isDraftHostAllowed('torrafaststore.vtex.app', { DECO_ALLOWED_PREVIEW_HOSTS: 'none' })).toBe(false);
	});

	test('the store WebOps preview deploys are allowed, one DNS label only', () => {
		const deploy = 'sfj-f88ac51--torrafaststore.preview.vtex.app';
		expect(isDraftHostAllowed(deploy, {})).toBe(true);
		expect(isDraftHostAllowed(deploy.toUpperCase(), {})).toBe(true);
		expect(isDraftHostAllowed('torrafaststore.preview.vtex.app', {})).toBe(false);
		expect(isDraftHostAllowed('--torrafaststore.preview.vtex.app', {})).toBe(false);
		expect(isDraftHostAllowed('a.b--torrafaststore.preview.vtex.app', {})).toBe(false);
		expect(isDraftHostAllowed('sfj-f88ac51--otherstore.preview.vtex.app', {})).toBe(false);
		expect(isDraftHostAllowed(`${deploy}.evil.example.com`, {})).toBe(false);
	});

	test('the kill switch also wins over the WebOps preview deploys', () => {
		expect(
			isDraftHostAllowed('sfj-f88ac51--torrafaststore.preview.vtex.app', { DECO_ALLOWED_PREVIEW_HOSTS: 'none' }),
		).toBe(false);
	});

	test('a request is local only when its client-facing host is', () => {
		for (const host of ['localhost', 'localhost:3000', '127.0.0.1:3000', '[::1]:3000', 'loja.localhost:3000']) {
			expect(isLocalDraftRequest({ host })).toBe(true);
		}
		for (const host of [
			'torrafaststore.vtex.app',
			'localhost.example.com',
			'evillocalhost',
			'127.0.0.1.example.com',
		]) {
			expect(isLocalDraftRequest({ host })).toBe(false);
		}
		expect(isLocalDraftRequest({})).toBe(false);
		// A public hostname behind a local router, and the reverse, follow the client-facing one.
		expect(isLocalDraftRequest({ host: 'localhost:3000', 'x-forwarded-host': 'torrafaststore.vtex.app' })).toBe(
			false,
		);
		expect(isLocalDraftRequest({ host: 'pod.internal', 'x-forwarded-host': 'localhost:3000' })).toBe(true);
	});

	test('candidates: first entry of the forwarded chain, then host', () => {
		expect(draftHostsFromHeaders({ 'x-forwarded-host': 'a.com, b.internal', host: 'c.internal' })).toEqual([
			'a.com',
			'c.internal',
		]);
		expect(draftHostsFromHeaders({ host: 'c.com' })).toEqual(['c.com']);
		expect(draftHostsFromHeaders({})).toEqual([]);
	});
});

describe('resolveDraftDecofile', () => {
	beforeEach(() => clearDraftCache());

	test('is inert (no fetch) under the `none` kill switch', async () => {
		const fetchImpl = (() => {
			throw new Error('should not fetch when preview is disabled');
		}) as unknown as typeof fetch;
		const blocks = await resolveDraftDecofile({
			pointer: 'studio.decocms.com/api/x?token=t@v1',
			env: { DECO_ALLOWED_PREVIEW_HOSTS: 'none' },
			fetchImpl,
		});
		expect(blocks).toBeNull();
	});

	test('rejects a pointer whose authority is not an allowed API domain', async () => {
		const fetchImpl = (() => {
			throw new Error('should not fetch');
		}) as unknown as typeof fetch;
		const blocks = await resolveDraftDecofile({
			pointer: 'evil.example.com/api/x?token=t@v1',
			env: { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' },
			fetchImpl,
		});
		expect(blocks).toBeNull();
	});

	test('fetches, content-addresses by version, and caches', async () => {
		let calls = 0;
		let lastUrl = '';
		const fetchImpl = (async (url: string) => {
			calls++;
			lastUrl = url;
			return { ok: true, json: async () => ({ 'pages-1': page('/x', 'X', 'draft', 'd1') }) } as Response;
		}) as unknown as typeof fetch;
		const opts = {
			pointer: 'studio.decocms.com/api/org/decofile/mcp/main?token=tok@abc123',
			env: { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' },
			fetchImpl,
		};
		const first = await resolveDraftDecofile(opts);
		expect(first).not.toBeNull();
		expect(lastUrl).toContain('https://studio.decocms.com/api/org/decofile/mcp/main');
		expect(lastUrl).toContain('v=abc123');
		// Second call for the same pointer is served from cache (no extra fetch).
		await resolveDraftDecofile(opts);
		expect(calls).toBe(1);
	});
});

describe('adapter draft resolution', () => {
	const published = {
		'pages-home': { name: 'Home', path: '/', __cms: { contentType: 'home', documentId: 'home-doc' } },
		'pages-a': page('/promo', 'Promo (published)', 'live', 'promo-doc'),
	};
	const draft = {
		'pages-a': page('/promo', 'Promo (draft)', 'unpublished', 'promo-doc'),
		'pages-b': page('/promo-draft-only', 'Draft Only', 'brand new', 'draftonly-doc'),
	};
	const POINTER = 'studio.decocms.com/api/org/decofile/mcp/feature?token=tok@head1';
	const ENV = { DECO_ALLOWED_PREVIEW_HOSTS: 'preview.example.com' };

	let originalFetch: typeof fetch;
	let originalEnv: string | undefined;

	beforeEach(() => {
		clearDraftCache();
		originalFetch = globalThis.fetch;
		originalEnv = process.env.DECO_ALLOWED_PREVIEW_HOSTS;
		process.env.DECO_ALLOWED_PREVIEW_HOSTS = ENV.DECO_ALLOWED_PREVIEW_HOSTS;
		globalThis.fetch = (async () => ({ ok: true, json: async () => draft }) as Response) as unknown as typeof fetch;
	});
	afterEach(() => {
		globalThis.fetch = originalFetch;
		if (originalEnv === undefined) delete process.env.DECO_ALLOWED_PREVIEW_HOSTS;
		else process.env.DECO_ALLOWED_PREVIEW_HOSTS = originalEnv;
	});

	test('without a pointer, resolves the published content', async () => {
		const handler = createDecoCmsHandler(published, makeFakeRuntime());
		const promo = await handler.getEntryBySlug('landingPage', '/promo');
		expect(promo?.name).toBe('Promo (published)');
		expect((promo?.sections[0].data as { title: string }).title).toBe('live');
	});

	test('with a draft pointer, resolves the pulled draft snapshot (edited + new pages)', async () => {
		const handler = createDecoCmsHandler(published, makeFakeRuntime());
		const edited = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(edited?.name).toBe('Promo (draft)');
		expect((edited?.sections[0].data as { title: string }).title).toBe('unpublished');

		// A page that exists only in the draft resolves under the pointer...
		const newPage = await handler.getEntryBySlug('landingPage', '/promo-draft-only', POINTER);
		expect(newPage?.name).toBe('Draft Only');
		// ...but 404s on the published view.
		expect(await handler.getEntryBySlug('landingPage', '/promo-draft-only')).toBeNull();
	});

	test('an unresolvable pointer degrades to published rather than breaking', async () => {
		globalThis.fetch = (async () => ({ ok: false, json: async () => ({}) }) as Response) as unknown as typeof fetch;
		const handler = createDecoCmsHandler(published, makeFakeRuntime());
		const promo = await handler.getEntryBySlug('landingPage', '/promo', POINTER);
		expect(promo?.name).toBe('Promo (published)');
	});
});
