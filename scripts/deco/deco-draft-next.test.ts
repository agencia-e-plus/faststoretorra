import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { releaseFromBlocks, serveDelivery, type Delivery } from './delivery-fixture';

// Next runs pages from a precompiled runtime, so stubbing or swapping Next's `dist` modules cannot
// prove this patch works: only a real build and server can. The CMS deciding the drafts is the
// real SDK (the vendored runtime) over the local delivery fixture.
const ROOT = resolve(import.meta.dir, '../..');
const NEXT_BIN = join(ROOT, 'node_modules/next/dist/bin/next');
const PORT = Number(process.env.DECO_DRAFT_TEST_PORT ?? 4103);
const HOME = 'pages-faststore-home-home-ab072d36-5535-4550-a280-2ab71c5a2e3b';

const PAGE = `
import { patchNextPreviewForDraft } from '../lib/deco-draft-next-patch';
import { createDraftDecider, DECO_CMS_OPTIONS } from '../lib/deco-cms-options';

const runtime = __non_webpack_require__(process.env.DECO_RUNTIME);
globalThis[Symbol.for('decocms.blocks.test.deliveryOrigin')] = process.env.DECO_DELIVERY_ORIGIN;
const cms = runtime.createCMS({ blocks: runtime.blocks, ...DECO_CMS_OPTIONS });
// What src/server/deco-cms-adapter.ts installs.
patchNextPreviewForDraft(createDraftDecider(cms, runtime.parseDraftPointer));

export default function Page(props) {
	return <pre id="props">{JSON.stringify(props)}</pre>;
}
export async function getStaticProps({ previewData }) {
	return { props: { previewData: previewData ?? null, renderedAt: Date.now() }, revalidate: 300 };
}
`;

let fixture: string;
let server: ChildProcess | undefined;
let delivery: Delivery;
let POINTER: string;

type Rendered = { previewData: { releaseId?: string } | null; renderedAt: number };
type Reply = { status: number; headers: Record<string, string | string[] | undefined>; props: Rendered };

/** A GET with the headers a VTEX edge sends (`Host` included, which `fetch` can't set). */
function get(path: string, headers: Record<string, string> = {}): Promise<Reply> {
	return new Promise((done, fail) => {
		const req = httpRequest(
			{ host: '127.0.0.1', port: PORT, path, headers: { host: `localhost:${PORT}`, ...headers } },
			(res) => {
				let html = '';
				res.on('data', (chunk) => (html += chunk));
				res.on('end', () => {
					const json = html.match(/<pre id="props">([^<]*)/)?.[1]?.replaceAll('&quot;', '"');
					done({ status: res.statusCode ?? 0, headers: res.headers, props: JSON.parse(json ?? 'null') });
				});
			},
		);
		req.on('error', fail);
		req.end();
	});
}

const setCookie = (reply: Reply) => [reply.headers['set-cookie'] ?? []].flat().join('\n');
const cacheControl = (reply: Reply) => String(reply.headers['cache-control'] ?? '');
const draft = (pointer: string) => `/?__draft=${encodeURIComponent(pointer)}`;

beforeAll(async () => {
	delivery = serveDelivery(await releaseFromBlocks());
	POINTER = delivery.setDraft('next-draft', { [HOME]: { name: 'Home (draft)', path: '/', sections: [] } });

	fixture = mkdtempSync(join(tmpdir(), 'deco-draft-next-'));
	mkdirSync(join(fixture, 'pages'));
	mkdirSync(join(fixture, 'lib'));
	symlinkSync(join(ROOT, 'node_modules'), join(fixture, 'node_modules'));
	for (const file of ['deco-draft-next-patch.ts', 'deco-cms-options.ts']) {
		copyFileSync(join(ROOT, 'src/server', file), join(fixture, 'lib', file));
	}
	writeFileSync(join(fixture, 'pages/index.tsx'), PAGE);
	writeFileSync(join(fixture, 'next.config.js'), 'module.exports = { typescript: { ignoreBuildErrors: true } };');

	const env = {
		...process.env,
		DECO_RUNTIME: join(ROOT, 'src/server/vendor/deco-cms.cjs'),
		DECO_DELIVERY_ORIGIN: delivery.origin,
	};
	// FastStore's CLI builds with webpack, which selects this same runtime bundle.
	const build = spawnSync('node', [NEXT_BIN, 'build', '--webpack'], { cwd: fixture, encoding: 'utf8', env });
	if (build.status !== 0) throw new Error(`next build failed:\n${build.stdout}\n${build.stderr}`);

	server = spawn('node', [NEXT_BIN, 'start', '-p', String(PORT)], { cwd: fixture, stdio: 'ignore', env });
	for (let i = 0; i < 80; i++) {
		if (await get('/').catch(() => null)) return;
		await Bun.sleep(250);
	}
	throw new Error('next start did not come up');
}, 240_000);

afterAll(() => {
	server?.kill();
	delivery?.stop();
	if (fixture) rmSync(fixture, { recursive: true, force: true });
});

describe('?__draft= on a real Next build', () => {
	test('a request without a draft is served from the ISR cache', async () => {
		const reply = await get('/');
		expect(cacheControl(reply)).toContain('s-maxage');
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
	});

	test('a valid draft bypasses the cache, reaches getStaticProps and is noindex', async () => {
		const reply = await get(draft(POINTER));
		expect(cacheControl(reply)).toContain('no-store');
		expect(reply.props.previewData).toEqual({ releaseId: POINTER });
		expect(reply.headers['x-robots-tag']).toBe('noindex, nofollow');
		expect(setCookie(reply)).toContain('__deco_draft=');
		expect(setCookie(reply)).not.toContain('__prerender_bypass');
		expect(setCookie(reply)).not.toContain('__next_preview_data');
	});

	test('the draft cookie carries navigation', async () => {
		const reply = await get('/', { cookie: `__deco_draft=${encodeURIComponent(POINTER)}` });
		expect(cacheControl(reply)).toContain('no-store');
		expect(reply.props.previewData).toEqual({ releaseId: POINTER });
	});

	test('a draft render does not poison the published cache', async () => {
		const before = await get('/');
		await get(draft(POINTER));
		const after = await get('/');
		expect(after.props.previewData).toBeNull();
		expect(after.props.renderedAt).toBe(before.props.renderedAt);
	});

	test('a host outside the preview hosts stays published, with no cookie', async () => {
		const reply = await get(draft(POINTER), { host: 'shop.example.com' });
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
		expect(cacheControl(reply)).toContain('s-maxage');
	});

	test('X-Forwarded-Host cannot open drafts on a host that reaches the app directly', async () => {
		const reply = await get(draft(POINTER), {
			host: 'shop.example.com',
			'x-forwarded-host': 'torrafaststore.vtex.app',
		});
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
	});

	test('production never renders a draft, even routed through torrafaststore.vtex.app', async () => {
		const reply = await get(draft(POINTER), {
			host: 'torrafaststore.vtex.app',
			'x-forwarded-host': 'www.lojastorra.com.br',
			'x-forwarded-proto': 'https',
		});
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
		// www keeps the cache.
		expect(cacheControl(reply)).toContain('s-maxage');
	});

	test('a WebOps preview deploy host renders the draft', async () => {
		const reply = await get(draft(POINTER), { host: 'sfj-f88ac51--torrafaststore.preview.vtex.app' });
		expect(cacheControl(reply)).toContain('no-store');
		expect(reply.props.previewData).toEqual({ releaseId: POINTER });
		// The VTEX proxy chain reports http; the cookie still goes cross-site for Studio's frame.
		for (const attribute of ['HttpOnly', 'Secure', 'SameSite=None', 'Partitioned']) {
			expect(setCookie(reply)).toContain(attribute);
		}
	});

	test('a request routed only by *.vtex.app names renders uncached, draft or not', async () => {
		const first = await get('/', { host: 'torrafaststore.vtex.app' });
		const second = await get('/', { host: 'torrafaststore.vtex.app' });
		expect(cacheControl(first)).toContain('no-store');
		expect(first.props.previewData).toEqual({});
		expect(second.props.renderedAt).toBeGreaterThan(first.props.renderedAt);
		expect(first.headers['set-cookie']).toBeUndefined();
		expect(first.headers['x-robots-tag']).toBeUndefined();
	});

	test("the draft cookie is the SDK's on every preview host, the dev server included", async () => {
		// v7 wrote a same-site cookie on localhost; v8's is always the cross-site one Studio's frame needs.
		const reply = await get(draft(POINTER));
		expect(setCookie(reply)).toMatch(/^__deco_draft=[^;]+; Path=\/; HttpOnly; Secure; SameSite=None; Partitioned$/);
	});

	test('a draft of another Studio site never renders', async () => {
		const foreign = POINTER.replace('/sites/faststoretorra/', '/sites/someone-else/');
		const reply = await get(draft(foreign));
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
		expect(cacheControl(reply)).toContain('s-maxage');
	});

	test('a malformed pointer stays published and sets nothing', async () => {
		const reply = await get('/?__draft=garbage');
		expect(reply.headers['set-cookie']).toBeUndefined();
		expect(reply.props.previewData).toBeNull();
		expect(cacheControl(reply)).toContain('s-maxage');
	});

	test('?__draft=off clears the cookie, renders the release and is not cached', async () => {
		const reply = await get('/?__draft=off', { cookie: `__deco_draft=${encodeURIComponent(POINTER)}` });
		expect(setCookie(reply)).toContain('__deco_draft=;');
		expect(setCookie(reply)).toContain('Max-Age=0');
		expect(reply.props.previewData).toEqual({});
		expect(cacheControl(reply)).toContain('no-store');
	});

	test('a client-sent bypass cookie never turns Draft Mode on', async () => {
		const reply = await get('/', { cookie: '__prerender_bypass=forged; __next_preview_data=forged' });
		expect(reply.props.previewData).toBeNull();
		expect(cacheControl(reply)).toContain('s-maxage');
	});
});
