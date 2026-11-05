import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// Next runs pages from a precompiled runtime, so stubbing or swapping Next's
// `dist` modules cannot prove this patch works: only a real build and server can.
const ROOT = resolve(import.meta.dir, '../..');
const NEXT_BIN = join(ROOT, 'node_modules/next/dist/bin/next');
const PORT = 4571;
const POINTER = 'studio.decocms.com/api/org/decofile/vir_x/branch?token=abc.def@765909fa';
const ALLOWED_HOST = 'torrafaststore.vtex.app';

const PAGE = `
import { patchNextPreviewForDraft } from '../lib/deco-draft-next-patch';
patchNextPreviewForDraft();
export default function Page(props) {
	return <pre id="props">{JSON.stringify(props)}</pre>;
}
export async function getStaticProps({ previewData }) {
	return { props: { previewData: previewData ?? null, renderedAt: Date.now() } };
}
`;

let fixture: string;
let server: ChildProcess | undefined;

type Rendered = { previewData: { releaseId?: string } | null; renderedAt: number };

async function get(path: string, headers: Record<string, string> = {}) {
	const res = await fetch(`http://localhost:${PORT}${path}`, {
		headers: { 'x-forwarded-host': ALLOWED_HOST, 'x-forwarded-proto': 'https', ...headers },
	});
	const html = await res.text();
	const json = html.match(/<pre id="props">([^<]*)/)?.[1]?.replaceAll('&quot;', '"');
	return { res, props: JSON.parse(json ?? 'null') as Rendered };
}

beforeAll(async () => {
	fixture = mkdtempSync(join(tmpdir(), 'deco-draft-next-'));
	mkdirSync(join(fixture, 'pages'));
	mkdirSync(join(fixture, 'lib'));
	symlinkSync(join(ROOT, 'node_modules'), join(fixture, 'node_modules'));
	for (const file of ['deco-draft.ts', 'deco-draft-next-patch.ts']) {
		copyFileSync(join(ROOT, 'src/server', file), join(fixture, 'lib', file));
	}
	writeFileSync(join(fixture, 'pages/index.tsx'), PAGE);
	writeFileSync(join(fixture, 'next.config.js'), 'module.exports = { typescript: { ignoreBuildErrors: true } };');

	// FastStore's CLI builds with webpack, which selects this same runtime bundle.
	const build = spawnSync('node', [NEXT_BIN, 'build', '--webpack'], { cwd: fixture, encoding: 'utf8' });
	if (build.status !== 0) throw new Error(`next build failed:\n${build.stdout}\n${build.stderr}`);

	server = spawn('node', [NEXT_BIN, 'start', '-p', String(PORT)], { cwd: fixture, stdio: 'ignore' });
	for (let i = 0; i < 60; i++) {
		if (await fetch(`http://localhost:${PORT}/`).catch(() => null)) return;
		await Bun.sleep(250);
	}
	throw new Error('next start did not come up');
}, 180_000);

afterAll(() => {
	server?.kill();
	if (fixture) rmSync(fixture, { recursive: true, force: true });
});

describe('?__draft= on a real Next build', () => {
	test('a request without a draft is served from the SSG cache', async () => {
		const { res, props } = await get('/');
		expect(res.headers.get('cache-control')).toContain('s-maxage');
		expect(res.headers.get('set-cookie')).toBeNull();
		expect(props.previewData).toBeNull();
	});

	test('a valid draft bypasses the cache and reaches getStaticProps', async () => {
		const { res, props } = await get(`/?__draft=${encodeURIComponent(POINTER)}`);
		expect(res.headers.get('cache-control')).toContain('no-store');
		expect(props.previewData).toEqual({ releaseId: POINTER });
		const setCookie = res.headers.get('set-cookie') ?? '';
		expect(setCookie).toContain('__deco_draft=');
		expect(setCookie).not.toContain('__prerender_bypass');
		expect(setCookie).not.toContain('__next_preview_data');
	});

	test('the draft cookie carries navigation', async () => {
		const { res, props } = await get('/', { cookie: `__deco_draft=${encodeURIComponent(POINTER)}` });
		expect(res.headers.get('cache-control')).toContain('no-store');
		expect(props.previewData).toEqual({ releaseId: POINTER });
	});

	test('a draft render does not poison the published cache', async () => {
		const before = await get('/');
		await get(`/?__draft=${encodeURIComponent(POINTER)}`);
		const after = await get('/');
		expect(after.props.previewData).toBeNull();
		expect(after.props.renderedAt).toBe(before.props.renderedAt);
	});

	test('a host outside the allowlist stays published', async () => {
		const { res, props } = await get(`/?__draft=${encodeURIComponent(POINTER)}`, {
			'x-forwarded-host': 'evil.example.com',
		});
		expect(res.headers.get('set-cookie')).toBeNull();
		expect(props.previewData).toBeNull();
	});

	test('a WebOps preview deploy host renders the draft', async () => {
		const { res, props } = await get(`/?__draft=${encodeURIComponent(POINTER)}`, {
			'x-forwarded-host': 'sfj-f88ac51--torrafaststore.preview.vtex.app',
		});
		expect(res.headers.get('cache-control')).toContain('no-store');
		expect(props.previewData).toEqual({ releaseId: POINTER });
	});

	// The VTEX proxy chain does not report https to the app, so the public host decides.
	test('a public host gets the cross-site cookie even when the proxy reports http', async () => {
		const set = await get(`/?__draft=${encodeURIComponent(POINTER)}`, { 'x-forwarded-proto': 'http' });
		expect(set.res.headers.get('set-cookie')).toContain('SameSite=None; Secure; Partitioned');
		const clear = await get('/?__draft=off', { 'x-forwarded-proto': 'http' });
		expect(clear.res.headers.get('set-cookie')).toContain('SameSite=None; Secure; Partitioned; Max-Age=0');
	});

	test('a local host keeps the same-site cookie even when the proxy reports https', async () => {
		const { res } = await get('/?__draft=off', { 'x-forwarded-host': 'localhost:3000' });
		const setCookie = res.headers.get('set-cookie') ?? '';
		expect(setCookie).toContain('SameSite=Lax');
		expect(setCookie).not.toContain('Secure');
	});

	test('a malformed pointer stays published', async () => {
		const { res, props } = await get('/?__draft=garbage');
		expect(res.headers.get('set-cookie')).toBeNull();
		expect(props.previewData).toBeNull();
	});

	test('?__draft=off clears the cookie and renders published', async () => {
		const { res, props } = await get('/?__draft=off', { cookie: `__deco_draft=${encodeURIComponent(POINTER)}` });
		expect(res.headers.get('set-cookie')).toContain('__deco_draft=;');
		expect(res.headers.get('set-cookie')).toContain('Max-Age=0');
		expect(props.previewData).toBeNull();
	});
});
