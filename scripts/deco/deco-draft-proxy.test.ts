import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { releaseFromBlocks, serveDelivery, type Delivery } from './delivery-fixture';

// Draft Mode is switched on by FastStore's request proxy (patches/@faststore+core+4.10.2+003+deco-draft-proxy.patch),
// which forwards what src/server/deco-draft-proxy.ts answers. Only a real build and server prove
// that Next honours the forwarded headers: the proxy below is the patched Core proxy's draft part,
// line for line, over the real SDK (the vendored runtime) and the local delivery fixture.
const ROOT = resolve(import.meta.dir, '../..');
const NEXT_BIN = join(ROOT, 'node_modules/next/dist/bin/next');
const PORT = Number(process.env.DECO_DRAFT_TEST_PORT ?? 4103);
/** A second server of the same build, with previews turned off (`DECO_ALLOWED_PREVIEW_HOSTS=none`). */
const OFF_PORT = PORT + 1;
const HOME = 'pages-faststore-home-home-ab072d36-5535-4550-a280-2ab71c5a2e3b';

const PROXY = `
import { NextResponse } from 'next/server';
import { decoDraftFor, isRetiredPreviewRoute } from './lib/deco-draft-proxy';

globalThis[Symbol.for('decocms.blocks.test.deliveryOrigin')] = process.env.DECO_DELIVERY_ORIGIN;

export async function proxy(request) {
	if (isRetiredPreviewRoute(request.nextUrl.pathname)) return new NextResponse(null, { status: 404 });
	const draft = await decoDraftFor(request);
	const response = NextResponse.next(draft.requestHeaders ? { request: { headers: draft.requestHeaders } } : undefined);
	return draft.apply(response);
}
`;

const PAGE = `
export default function Page(props) {
	return <pre id="props">{JSON.stringify(props)}</pre>;
}
export async function getStaticProps({ previewData }) {
	return { props: { previewData: previewData ?? null, renderedAt: Date.now() }, revalidate: 300 };
}
`;

// An API route that shows the Cookie header it got, and a stand-in for FastStore's preview route
// (core src/pages/api/preview.ts signs Next's preview cookies for whoever asks).
const ECHO = `export default function handler(req, res) { res.json({ cookie: req.headers.cookie ?? null }); }`;
const MINT = `export default function handler(req, res) { res.setPreviewData({ releaseId: 'minted' }); res.end('minted'); }`;

let fixture: string;
const servers: ChildProcess[] = [];
let delivery: Delivery;
let POINTER: string;

type Rendered = { previewData: { releaseId?: string } | null; renderedAt: number };
type Reply = { status: number; headers: Record<string, string | string[] | undefined>; props: Rendered; body: string };

/** A GET with the headers a VTEX edge sends (`Host` included, which `fetch` can't set). */
function get(path: string, headers: Record<string, string> = {}, port = PORT): Promise<Reply> {
	return new Promise((done, fail) => {
		const req = httpRequest(
			{ host: '127.0.0.1', port, path, headers: { host: `localhost:${port}`, ...headers } },
			(res) => {
				let body = '';
				res.on('data', (chunk) => (body += chunk));
				res.on('end', () => {
					const html = body.match(/<pre id="props">([^<]*)/)?.[1]?.replaceAll('&quot;', '"');
					// `/_next/data/<build>/index.json` answers the props as JSON.
					const props = html ? JSON.parse(html) : body.startsWith('{') ? JSON.parse(body).pageProps : null;
					done({ status: res.statusCode ?? 0, headers: res.headers, props, body });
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

async function start(port: number, env: NodeJS.ProcessEnv): Promise<void> {
	const server = spawn('node', [NEXT_BIN, 'start', '-p', String(port)], { cwd: fixture, stdio: 'ignore', env });
	servers.push(server);
	for (let i = 0; i < 80; i++) {
		if (await get('/', {}, port).catch(() => null)) return;
		await Bun.sleep(250);
	}
	throw new Error(`next start did not come up on ${port}`);
}

beforeAll(async () => {
	delivery = serveDelivery(await releaseFromBlocks());
	POINTER = delivery.setDraft('next-draft', { [HOME]: { name: 'Home (draft)', path: '/', sections: [] } });

	fixture = mkdtempSync(join(tmpdir(), 'deco-draft-proxy-'));
	mkdirSync(join(fixture, 'pages'));
	mkdirSync(join(fixture, 'lib', 'vendor'), { recursive: true });
	symlinkSync(join(ROOT, 'node_modules'), join(fixture, 'node_modules'));
	for (const file of ['deco-draft-proxy.ts', 'deco-cms-options.ts', 'deco-cms.ts', 'deco-runtime.ts']) {
		copyFileSync(join(ROOT, 'src/server', file), join(fixture, 'lib', file));
	}
	copyFileSync(join(ROOT, 'src/server/vendor/deco-cms.cjs'), join(fixture, 'lib/vendor/deco-cms.cjs'));
	writeFileSync(join(fixture, 'proxy.ts'), PROXY);
	writeFileSync(join(fixture, 'pages/index.tsx'), PAGE);
	mkdirSync(join(fixture, 'pages/api'));
	writeFileSync(join(fixture, 'pages/api/echo.js'), ECHO);
	writeFileSync(join(fixture, 'pages/api/preview.js'), MINT);
	writeFileSync(join(fixture, 'next.config.js'), 'module.exports = { typescript: { ignoreBuildErrors: true } };');

	const env = { ...process.env, DECO_DELIVERY_ORIGIN: delivery.origin };
	// FastStore's CLI builds with webpack.
	const build = spawnSync('node', [NEXT_BIN, 'build', '--webpack'], { cwd: fixture, encoding: 'utf8', env });
	if (build.status !== 0) throw new Error(`next build failed:\n${build.stdout}\n${build.stderr}`);
	await start(PORT, env);
	await start(OFF_PORT, { ...env, DECO_ALLOWED_PREVIEW_HOSTS: 'none' });
}, 300_000);

afterAll(() => {
	for (const server of servers) server.kill();
	delivery?.stop();
	if (fixture) rmSync(fixture, { recursive: true, force: true });
});

describe('?__draft= through the request proxy, on a real Next build', () => {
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
		// Draft Mode lives in the forwarded request only: Next's cookies never reach the browser.
		expect(setCookie(reply)).not.toContain('__prerender_bypass');
		expect(setCookie(reply)).not.toContain('__next_preview_data');
	});

	test('the draft cookie carries navigation, page data requests included', async () => {
		const cookie = `__deco_draft=${encodeURIComponent(POINTER)}`;
		const reply = await get('/', { cookie });
		expect(cacheControl(reply)).toContain('no-store');
		expect(reply.props.previewData).toEqual({ releaseId: POINTER });
		const buildId = readFileSync(join(fixture, '.next/BUILD_ID'), 'utf8').trim();
		const data = await get(`/_next/data/${buildId}/index.json`, { cookie, 'x-nextjs-data': '1' });
		expect(data.props.previewData).toEqual({ releaseId: POINTER });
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

	test('a draft of another Studio site never renders, dot segments included', async () => {
		const foreign = POINTER.replace('/sites/faststoretorra/', '/sites/someone-else/');
		const climbing = POINTER.replace('/drafts/next-draft/', '/drafts/../../someone-else/drafts/next-draft/');
		for (const pointer of [foreign, climbing]) {
			const reply = await get(draft(pointer));
			expect(reply.headers['set-cookie']).toBeUndefined();
			expect(reply.props.previewData).toBeNull();
			expect(cacheControl(reply)).toContain('s-maxage');
		}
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

	test('a client-sent bypass cookie never turns Draft Mode on, not even with the real id', async () => {
		const { preview } = JSON.parse(readFileSync(join(fixture, '.next/prerender-manifest.json'), 'utf8'));
		for (const cookie of [
			'__prerender_bypass=forged; __next_preview_data=forged',
			`__prerender_bypass=${preview.previewModeId}`,
			`a=1; __prerender_bypass=${preview.previewModeId}; b=2`,
		]) {
			const reply = await get('/', { cookie });
			expect(reply.props.previewData).toBeNull();
			expect(cacheControl(reply)).toContain('s-maxage');
		}
	});

	test('DECO_ALLOWED_PREVIEW_HOSTS=none turns previews off everywhere', async () => {
		const drafted = await get(draft(POINTER), {}, OFF_PORT);
		expect(drafted.headers['set-cookie']).toBeUndefined();
		expect(drafted.props.previewData).toBeNull();
		expect(cacheControl(drafted)).toContain('s-maxage');
		const vtex = await get('/', { host: 'torrafaststore.vtex.app' }, OFF_PORT);
		expect(vtex.props.previewData).toBeNull();
		expect(cacheControl(vtex)).toContain('s-maxage');
	});

	test('API routes never get the preview secret, not even on *.vtex.app with a draft', async () => {
		const cookie = `__deco_draft=${encodeURIComponent(POINTER)}; __prerender_bypass=forged; a=1`;
		let routed = 0;
		for (const path of ['/api/echo', '/%61pi/echo']) {
			const reply = await get(path, { host: 'torrafaststore.vtex.app', cookie });
			// An encoded spelling may not reach the route at all (Next answers its 404 page then).
			if (!reply.body.startsWith('{')) continue;
			routed++;
			const forwarded = JSON.parse(reply.body).cookie as string;
			expect(forwarded).toContain('a=1');
			expect(forwarded).toContain('__deco_draft=');
			expect(forwarded).not.toContain('__prerender_bypass');
			expect(forwarded).not.toContain('__next_preview_data');
		}
		expect(routed).toBeGreaterThan(0);
	});

	test("FastStore's preview route is not served, so nobody gets Next's preview cookies from it", async () => {
		const query = '?contentType=home&documentId=x&releaseId=y';
		const literal = await get(`/api/preview${query}`, { host: 'www.lojastorra.com.br' });
		expect(literal.status).toBe(404);
		expect(literal.headers['set-cookie']).toBeUndefined();
		// Encoded spellings and a trailing slash never reach the handler either.
		for (const path of ['/api/%70review', '/%61pi/preview', '/api/preview/', '/api/%2570review']) {
			const reply = await get(`${path}${query}`, { host: 'www.lojastorra.com.br' });
			expect(reply.body).not.toBe('minted');
			expect(reply.headers['set-cookie']).toBeUndefined();
		}
	});
});
