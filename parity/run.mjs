#!/usr/bin/env node
/**
 * Parity harness CLI.
 *
 *   node parity/run.mjs record   [--no-build]
 *   node parity/run.mjs compare  [--target <url>] [--only <substr>] [--label <name>] [--rebuild]
 *
 * Every step runs once per clock in pages.json `clocks` (the store's content
 * is date-gated, and SSG bakes the build-time clock into the pages).
 *
 * record:  1) live pass — the store build (patch-package, deco runtime,
 *             `faststore build`, which prerenders pages) and then
 *             `next start .faststore` run with the upstream proxy in record
 *             mode (build fetches land under the case "build~<clock>");
 *             every third-party browser request is recorded into per-case
 *             HAR files;
 *          2) capture pass — restarts everything in replay mode and writes the
 *             baseline screenshots + snapshots (exactly the conditions compare
 *             uses), so the baseline is itself a replayed run.
 * compare: replay mode against --target (default: starts the local parity
 *          build). Writes parity/runs/<label>/{actual,diff,summary.*} and exits
 *          non-zero on any pixel, snapshot or missing-capture difference.
 *          A --target served elsewhere must load parity/runtime/node-shim.cjs
 *          with PARITY_UPSTREAM=http://127.0.0.1:<upstreamPort> (printed at
 *          start) to get the replayed upstream data.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import v8 from 'node:v8';
import vm from 'node:vm';
import { chromium } from 'playwright';
import {
	globToRegExp,
	runCase,
	setMaskedHeaders,
	setMinSettleMs,
	setSettleWaitFor,
	setSkeletonSelector,
} from './lib/capture.mjs';
import { compareCase } from './lib/compare.mjs';
import { startUpstream } from './lib/upstream.mjs';
import { startDraftStub } from './lib/draft-stub.mjs';
import { REPO, ROOT, build, buildInfo, isBuilt, killChildren, startSite } from './lib/server.mjs';

const args = process.argv.slice(2);
const cmd = args[0];
const flag = (name) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 ? args[i + 1] : undefined;
};
const has = (name) => args.includes(`--${name}`);
// A distinct process title, so a `pkill -f parity/run.mjs` aimed at a sibling
// repo's harness on the same machine does not stop this one.
process.title = `store-parity ${cmd ?? ''}`.trim();
const log = (...m) => console.log(...m);

// A run takes 25-50 minutes. On macOS an idle system sleep (or a Power Nap
// dark wake) freezes Node, Chromium and the Next server mid-case: a case then
// takes 15+ minutes wall clock and a page caught mid-sleep can time out its
// fetches. `caffeinate -i -s -w <pid>` holds a no-idle-sleep assertion for
// exactly the lifetime of this process.
if (process.platform === 'darwin' && cmd !== 'promote') {
	const { spawn } = await import('node:child_process');
	try {
		spawn('caffeinate', ['-i', '-s', '-w', String(process.pid)], { stdio: 'ignore', detached: true })
			.on('error', () => {})
			.unref();
	} catch {}
}

// Make sure Ctrl-C / kill never leaves the preview server or proxy holding the ports.
for (const sig of cmd === 'serve' ? ['SIGTERM', 'SIGHUP'] : ['SIGINT', 'SIGTERM', 'SIGHUP']) {
	process.on(sig, () => {
		console.error(`[parity] received ${sig}; stopping`);
		killChildren();
		process.exit(130);
	});
}

const PARITY = path.join(ROOT, 'parity');
const BASE = path.join(PARITY, 'baseline');
const manifest = JSON.parse(fs.readFileSync(path.join(PARITY, 'pages.json'), 'utf8'));
setMaskedHeaders(manifest.maskHeaders);
setSkeletonSelector(manifest.skeletonSelector);
setMinSettleMs(manifest.minSettleMs);
setSettleWaitFor(manifest.settleWaitFor);
const SITE_PORT = manifest.ports?.site ?? 4673;
const UP_PORT = manifest.ports?.upstream ?? 4680;
const CLOCKS = Object.fromEntries(Object.entries(manifest.clocks).filter(([k]) => !k.startsWith('$')));
const PRIMARY = manifest.primaryClock ?? Object.keys(CLOCKS)[0];
const FORBID = manifest.upstream?.forbid ?? [];
const STABLE = manifest.upstream?.stable ?? [];

/**
 * Cases are expanded per viewport and per clock. A case runs at the primary
 * clock unless it lists `clocks`; its id is `<id>@<viewport>` at the primary
 * clock and `<id>~<clock>@<viewport>` at any other.
 */
function expandCases() {
	const cases = [];
	const tag = (id, clock) => (clock === PRIMARY ? id : `${id}~${clock}`);
	for (const p of manifest.pages)
		for (const clock of p.clocks ?? [PRIMARY])
			for (const vp of p.viewports ?? Object.keys(manifest.viewports))
				cases.push({ ...p, kind: 'page', clock, viewport: vp, id: `${tag(p.id, clock)}@${vp}` });
	for (const f of manifest.flows ?? [])
		for (const clock of f.clocks ?? [PRIMARY])
			for (const vp of f.viewports ?? Object.keys(manifest.viewports))
				cases.push({ ...f, kind: 'flow', clock, viewport: vp, id: `${tag(f.id, clock)}@${vp}` });
	for (const t of manifest.texts ?? [])
		for (const clock of t.clocks ?? [PRIMARY]) cases.push({ ...t, kind: 'text', clock, id: tag(t.id, clock) });
	for (const c of cases) {
		if (!CLOCKS[c.clock]) throw new Error(`case ${c.id}: unknown clock ${c.clock}`);
		c.now = CLOCKS[c.clock];
	}
	const only = flag('only');
	return only ? cases.filter((c) => only.split(',').some((o) => c.id.includes(o))) : cases;
}

/** Clocks to run, in manifest order, restricted to those the selected cases use (or --clock). */
function clocksFor(cases) {
	const want = flag('clock');
	return Object.keys(CLOCKS).filter((k) => (want ? k === want : cases.some((c) => c.clock === k)));
}

const siteEnv = (upstreamUrl, clock) => ({
	PARITY_UPSTREAM: upstreamUrl,
	PARITY_NOW: CLOCKS[clock],
	PARITY_SEED: manifest.randomSeed,
	...Object.fromEntries(Object.entries(manifest.siteEnv ?? {}).filter(([k]) => !k.startsWith('$'))),
});

// Diffing decodes three full-page RGBA bitmaps per screenshot (a 1440x8000 page
// is 46 MB each). pngjs objects stay referenced from work queued for the next
// tick, so a synchronous loop over every case never lets them be collected: a
// full compare's diff phase passed 1.8 GB. Each case therefore yields to the
// event loop and then forces a GC; the phase stays near 300 MB.
v8.setFlagsFromString('--expose-gc');
const collect = globalThis.gc ?? vm.runInNewContext('gc');
const compareCaseAndCollect = async (opts) => {
	const r = compareCase(opts);
	await new Promise((resolve) => setImmediate(resolve));
	collect();
	return r;
};

const fileId = (id) => id.replace(/[^a-zA-Z0-9@._-]+/g, '_');

// A renderer that disappears mid-case (seen on a memory-starved Linux host) can
// leave Playwright awaiting a protocol reply that never comes: no timer is
// pending and the run hangs forever. Every attempt therefore gets a deadline far
// above the slowest case (the store locator, ~3 min live); past it the browser
// is killed, so the existing "browser lost" path relaunches it and retries the
// case once. A wedged browser may not answer close(), hence the SIGKILL.
const CASE_DEADLINE_MS = Number(process.env.PARITY_CASE_DEADLINE_MS || 10 * 60_000);
function withDeadline(promise, id) {
	let timer;
	const deadline = new Promise((_, reject) => {
		timer = setTimeout(() => {
			try {
				execFileSync('pkill', ['-KILL', '-P', String(process.pid), '-f', 'chrom'], { stdio: 'ignore' });
			} catch {}
			reject(
				Object.assign(
					new Error(`case ${id} exceeded ${CASE_DEADLINE_MS / 1000}s (browser wedged); browser killed`),
					{ wedged: true },
				),
			);
		}, CASE_DEADLINE_MS);
	});
	// The abandoned attempt rejects once its browser is gone; keep that quiet.
	promise.catch(() => {});
	return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

async function capturePass({ cases, baseURL, mode, upstream, outDir, harDir }) {
	// A browser that dies mid-run (a host sleep or OOM kill) would otherwise turn
	// every remaining case into "Target page, context or browser has been closed":
	// relaunch it and retry the interrupted case once.
	const launch = () => chromium.launch({ args: manifest.chromiumArgs ?? [] });
	let browser = await launch();
	const results = [];
	try {
		for (const kase of cases) {
			if (!browser.isConnected()) {
				log('  [browser] disconnected; relaunching');
				browser = await launch();
			}
			upstream.setCase(kase.id);
			const harPath = path.join(harDir, `${fileId(kase.id)}.har`);
			if (mode === 'replay' && kase.kind !== 'text' && !fs.existsSync(harPath)) {
				results.push({
					id: kase.id,
					error: `no HAR fixture ${path.relative(ROOT, harPath)} (run parity:record)`,
				});
				continue;
			}
			const t0 = Date.now();
			const attempt = (retry = false) =>
				withDeadline(runCase({ browser, manifest, kase, baseURL, mode, harPath, log, retry }), kase.id);
			try {
				let captured;
				try {
					captured = await attempt();
				} catch (err) {
					// A `parity-retry:` error is a known transient (see capture.mjs):
					// the case runs once more in a fresh context.
					if (browser.isConnected() && !err.wedged && !/^parity-retry:/.test(err.message)) throw err;
					if (!browser.isConnected() || err.wedged) {
						await Promise.race([
							browser.close().catch(() => {}),
							new Promise((r) => setTimeout(r, 10_000)),
						]);
						log(`  [browser] lost during ${kase.id} (${err.message}); relaunching and retrying`);
						browser = await launch();
					} else log(`  [retry] ${kase.id}: ${err.message}`);
					captured = await attempt(true);
				}
				const { screenshots, snapshot, diagnostics } = captured;
				if (outDir) {
					fs.mkdirSync(path.join(outDir, 'screens'), { recursive: true });
					fs.mkdirSync(path.join(outDir, 'snapshots'), { recursive: true });
					for (const s of screenshots)
						fs.writeFileSync(
							path.join(outDir, 'screens', `${fileId(kase.id)}--${fileId(s.name)}.png`),
							s.buf,
						);
					fs.writeFileSync(
						path.join(outDir, 'snapshots', `${fileId(kase.id)}.json`),
						JSON.stringify(snapshot, null, 2) + '\n',
					);
				}
				results.push({
					id: kase.id,
					screenshots: screenshots.map((s) => s.name),
					...(diagnostics?.harMisses?.length ? { harMisses: diagnostics.harMisses } : {}),
					...(diagnostics?.selfReloads?.length ? { selfReloads: diagnostics.selfReloads } : {}),
				});
				log(`  ok   ${kase.id} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
			} catch (err) {
				results.push({ id: kase.id, error: err.message });
				log(`  FAIL ${kase.id}: ${err.message}`);
			}
		}
	} finally {
		await browser.close().catch(() => {});
	}
	return results;
}

/** Strip cookies from recorded HARs: they are never needed for replay and must not be committed. */
function sanitizeHars(harDir) {
	const DROP = new Set(['cookie', 'set-cookie', 'authorization']);
	for (const f of fs.readdirSync(harDir).filter((x) => x.endsWith('.har'))) {
		const file = path.join(harDir, f);
		const har = JSON.parse(fs.readFileSync(file, 'utf8'));
		for (const e of har.log.entries) {
			for (const side of [e.request, e.response]) {
				side.headers = side.headers.filter((h) => !DROP.has(h.name.toLowerCase()));
				side.cookies = [];
			}
		}
		fs.writeFileSync(file, JSON.stringify(har));
	}
}

async function record() {
	const cases = expandCases();
	const harDir = path.join(BASE, 'har');
	const storePath = path.join(BASE, 'upstream.json');
	const partial = !!flag('only') || !!flag('clock');
	if (partial) throw new Error('record --only/--clock is not supported: the upstream store is rewritten as a whole');
	fs.rmSync(BASE, { recursive: true, force: true });
	fs.mkdirSync(harDir, { recursive: true });
	const clocks = clocksFor(cases);

	log('[record] pass 1/2: live recording (upstream + HAR)');
	let upstream = await startUpstream({
		port: UP_PORT,
		mode: 'record',
		storePath,
		forbid: FORBID,
		stable: STABLE,
		log,
	});
	const r1 = [];
	try {
		for (const clock of clocks) {
			// Build-time static generation is part of the recording: the static
			// pages are rendered from exactly the upstream data in upstream.json.
			upstream.setCase(`build~${clock}`);
			if (!has('no-build')) await build({ clock, env: siteEnv(upstream.url, clock), log });
			else if (!isBuilt(clock)) throw new Error(`--no-build but there is no parity build for clock ${clock}`);
			const site = await startSite({ clock, port: SITE_PORT, env: siteEnv(upstream.url, clock), log });
			try {
				r1.push(
					...(await capturePass({
						cases: cases.filter((c) => c.clock === clock),
						baseURL: site.url,
						mode: 'record',
						upstream,
						outDir: null,
						harDir,
					})),
				);
			} finally {
				await upstream.drain();
				await site.stop();
			}
		}
	} finally {
		await upstream.drain();
		upstream.save();
		await upstream.close();
	}
	sanitizeHars(harDir);
	const failed1 = r1.filter((r) => r.error);
	if (failed1.length) log(`[record] ${failed1.length} case(s) failed during recording`);
	const recordViolations = upstream.violations;

	log('[record] pass 2/2: baseline capture in replay mode');
	upstream = await startUpstream({ port: UP_PORT, mode: 'replay', storePath, forbid: FORBID, stable: STABLE, log });
	const r2 = [];
	try {
		for (const clock of clocks) {
			const site = await startSite({ clock, port: SITE_PORT, env: siteEnv(upstream.url, clock), log });
			try {
				r2.push(
					...(await capturePass({
						cases: cases.filter((c) => c.clock === clock),
						baseURL: site.url,
						mode: 'replay',
						upstream,
						outDir: BASE,
						harDir,
					})),
				);
			} finally {
				await site.stop();
			}
		}
	} finally {
		await upstream.close();
	}
	const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
	const { execSync } = await import('node:child_process');
	const sha = execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim();
	const dirty = execSync('git status --porcelain', { cwd: ROOT }).toString().trim() !== '';
	const installed = (name) => {
		try {
			return JSON.parse(fs.readFileSync(path.join(REPO, 'node_modules', name, 'package.json'), 'utf8')).version;
		} catch {
			return null;
		}
	};
	const meta = {
		recordedAt: new Date().toISOString(),
		gitSha: sha,
		gitDirty: dirty,
		clocks: Object.fromEntries(clocks.map((c) => [c, { now: CLOCKS[c], build: buildInfo(c) }])),
		contentRevision:
			'CMS content = .deco/blocks at gitSha (case-colliding names from the git index); VTEX responses recorded in upstream.json (build + runtime)',
		account: manifest.account,
		node: process.version,
		playwright:
			installed('playwright') ??
			JSON.parse(fs.readFileSync(path.join(PARITY, 'node_modules/playwright/package.json'), 'utf8')).version,
		chromium: await chromium.launch().then(async (b) => {
			const v = b.version();
			await b.close();
			return v;
		}),
		platform: `${process.platform}-${process.arch}`,
		packages: Object.fromEntries(
			Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
				.filter((k) => /^(@decocms|@faststore)\//.test(k))
				.concat(['@faststore/core', '@faststore/api', 'next', 'react'])
				.map((k) => [k, installed(k)]),
		),
		upstreamViolations: [...recordViolations, ...upstream.violations],
		upstreamMisses: upstream.misses,
		upstreamFuzzy: upstream.fuzzy,
		cases: r2,
	};
	fs.writeFileSync(path.join(BASE, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');
	const failed = r2.filter((r) => r.error);
	log(
		`[record] done: ${r2.length - failed.length}/${r2.length} cases captured, ${upstream.misses.length} upstream misses, ${upstream.fuzzy.length} fuzzy upstream matches, ${meta.upstreamViolations.length} forbidden upstream calls`,
	);
	for (const f of failed) log(`  - ${f.id}: ${f.error}`);
	for (const v of meta.upstreamViolations) log(`  - FORBIDDEN ${v.case}: ${v.key}`);
	process.exitCode = failed.length || meta.upstreamViolations.length ? 1 : 0;
}

async function compare() {
	const cases = expandCases();
	const label = flag('label') ?? new Date().toISOString().replace(/[:.]/g, '-');
	const outRoot = path.join(PARITY, 'runs', label);
	const actualDir = path.join(outRoot, 'actual');
	fs.rmSync(outRoot, { recursive: true, force: true });
	fs.mkdirSync(actualDir, { recursive: true });
	const storePath = path.join(BASE, 'upstream.json');
	const upstream = await startUpstream({
		port: UP_PORT,
		mode: 'replay',
		storePath,
		passthroughOnMiss: has('upstream-passthrough'),
		forbid: FORBID,
		stable: STABLE,
		log,
	});
	log(`[compare] upstream replay proxy at ${upstream.url}`);
	const target = flag('target');
	const clocks = clocksFor(cases);
	if (target && clocks.length > 1)
		throw new Error('--target serves one build (one clock): pass --clock <name> with it');
	try {
		const results = [];
		for (const clock of clocks) {
			let site = null;
			let baseURL = target;
			try {
				if (!baseURL) {
					if (has('rebuild') || !isBuilt(clock)) {
						upstream.setCase(`build~${clock}`);
						await build({ clock, env: siteEnv(upstream.url, clock), log });
					}
					site = await startSite({ clock, port: SITE_PORT, env: siteEnv(upstream.url, clock), log });
					baseURL = site.url;
				}
				baseURL = baseURL.replace(/\/$/, '');
				const mine = cases.filter((c) => c.clock === clock);
				log(
					`[compare] clock ${clock}: target ${baseURL}, ${mine.length} cases -> ${path.relative(ROOT, outRoot)}`,
				);
				results.push(
					...(await capturePass({
						cases: mine,
						baseURL,
						mode: 'replay',
						upstream,
						outDir: actualDir,
						harDir: path.join(BASE, 'har'),
					})),
				);
			} finally {
				if (site) await site.stop();
			}
		}
		const report = [];
		for (const r of results)
			report.push(
				await compareCaseAndCollect({
					id: r.id,
					fileId: fileId(r.id),
					error: r.error,
					baseDir: BASE,
					actualDir,
					outRoot,
					ignoreHeaders: manifest.ignoreHeaders,
					ignoreRequests: (manifest.thirdParty?.ignore ?? []).map(globToRegExp),
					approvedDifferences: manifest.approvedDifferences,
					approvedPixelDifferences: manifest.approvedPixelDifferences,
				}),
			);
		const summary = {
			label,
			target: target ?? 'local parity build',
			at: new Date().toISOString(),
			total: report.length,
			passed: report.filter((r) => r.ok).length,
			failed: report.filter((r) => !r.ok).length,
			pending: [...new Set(report.flatMap((r) => r.pending ?? []))],
			upstreamViolations: upstream.violations,
			upstreamMisses: upstream.misses,
			upstreamFuzzy: upstream.fuzzy,
			harMisses: Object.fromEntries(results.filter((r) => r.harMisses).map((r) => [r.id, r.harMisses])),
			selfReloads: Object.fromEntries(results.filter((r) => r.selfReloads).map((r) => [r.id, r.selfReloads])),
			cases: report,
		};
		fs.writeFileSync(path.join(outRoot, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
		const pass =
			summary.failed === 0 &&
			upstream.violations.length === 0 &&
			(!has('strict') || summary.pending.length === 0);
		const md = [
			`# Parity compare ${label}`,
			``,
			`target: ${summary.target}  `,
			`result: **${pass ? 'PASS' : 'FAIL'}** — ${summary.passed}/${summary.total} cases identical${summary.pending.length ? ` (${summary.pending.length} PENDING approval: ${summary.pending.join(', ')})` : ''}, upstream misses: ${upstream.misses.length}, fuzzy upstream matches: ${upstream.fuzzy.length}, forbidden upstream calls: ${upstream.violations.length}`,
			``,
			`| case | result | details |`,
			`|---|---|---|`,
			...report.map(
				(r) =>
					`| ${r.id} | ${r.ok ? (r.pending?.length ? 'PENDING' : 'ok') : '**DIFF**'} | ${[...r.problems, ...(r.approved?.length ? [`approved: ${r.approved.join(', ')}`] : []), ...(r.pending?.length ? [`pending approval: ${r.pending.join(', ')}`] : [])].join('; ').replace(/\|/g, '\\|')} |`,
			),
			``,
		].join('\n');
		fs.writeFileSync(path.join(outRoot, 'summary.md'), md);
		log(md);
		process.exitCode = pass && (!has('strict-upstream') || upstream.misses.length === 0) ? 0 : 1;
	} finally {
		await upstream.close();
	}
}

async function recompare() {
	// Authoring aid: re-diff an existing compare run's captures against the
	// current baseline and manifest rules (no browser, no server), e.g. after
	// a compare-time rule (thirdParty.ignore, approvals) changed.
	const label = flag('label');
	if (!label) throw new Error('recompare needs --label <compare run>');
	const outRoot = path.join(PARITY, 'runs', label);
	const actualDir = path.join(outRoot, 'actual');
	const prev = JSON.parse(fs.readFileSync(path.join(outRoot, 'summary.json'), 'utf8'));
	fs.rmSync(path.join(outRoot, 'diff'), { recursive: true, force: true });
	const report = [];
	for (const c of prev.cases)
		report.push(
			await compareCaseAndCollect({
				id: c.id,
				fileId: fileId(c.id),
				error: c.problems?.find((p) => p.startsWith('capture error: '))?.slice('capture error: '.length),
				baseDir: BASE,
				actualDir,
				outRoot,
				ignoreHeaders: manifest.ignoreHeaders,
				ignoreRequests: (manifest.thirdParty?.ignore ?? []).map(globToRegExp),
				approvedDifferences: manifest.approvedDifferences,
				approvedPixelDifferences: manifest.approvedPixelDifferences,
			}),
		);
	const summary = {
		...prev,
		recomparedAt: new Date().toISOString(),
		passed: report.filter((r) => r.ok).length,
		failed: report.filter((r) => !r.ok).length,
		pending: [...new Set(report.flatMap((r) => r.pending ?? []))],
		cases: report,
	};
	fs.writeFileSync(path.join(outRoot, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
	log(`[recompare] ${label}: ${summary.passed}/${summary.total} cases identical`);
	for (const r of report.filter((r) => !r.ok)) log(`  DIFF ${r.id}: ${r.problems.join('; ')}`);
	process.exitCode = summary.failed === 0 && (prev.upstreamViolations ?? []).length === 0 ? 0 : 1;
}

/** --clock <name>, or the primary clock. */
const oneClock = () => {
	const c = flag('clock') ?? PRIMARY;
	if (!CLOCKS[c]) throw new Error(`unknown clock ${c}`);
	return c;
};

async function probe() {
	// Authoring aid: run selected cases live (no fixtures written to baseline).
	const clock = oneClock();
	const cases = expandCases().filter((c) => c.clock === clock);
	const outRoot = path.join(PARITY, 'runs', 'probe');
	fs.rmSync(outRoot, { recursive: true, force: true });
	fs.mkdirSync(path.join(outRoot, 'har'), { recursive: true });
	if (!flag('target') && !isBuilt(clock))
		throw new Error(`no parity build for clock ${clock}: run parity:build first`);
	const upstream = await startUpstream({
		port: UP_PORT,
		mode: 'record',
		storePath: path.join(outRoot, 'upstream.json'),
		forbid: FORBID,
		stable: STABLE,
		log,
	});
	const site = flag('target')
		? null
		: await startSite({ clock, port: SITE_PORT, env: siteEnv(upstream.url, clock), log });
	try {
		await capturePass({
			cases,
			baseURL: (flag('target') ?? site.url).replace(/\/$/, ''),
			mode: 'record',
			upstream,
			outDir: outRoot,
			harDir: path.join(outRoot, 'har'),
		});
	} finally {
		await upstream.drain();
		if (site) await site.stop();
		upstream.save();
		await upstream.close();
		for (const v of upstream.violations) log(`  FORBIDDEN ${v.case}: ${v.key}`);
	}
}

async function buildOnly() {
	// Authoring aid: a parity build whose build-time fetches are recorded live
	// into parity/runs/probe-build/upstream.json (never the baseline).
	const clock = oneClock();
	const outRoot = path.join(PARITY, 'runs', 'probe-build');
	fs.mkdirSync(outRoot, { recursive: true });
	const upstream = await startUpstream({
		port: UP_PORT,
		mode: 'record',
		storePath: path.join(outRoot, 'upstream.json'),
		forbid: FORBID,
		stable: STABLE,
		log,
	});
	try {
		upstream.setCase(`build~${clock}`);
		await build({ clock, env: siteEnv(upstream.url, clock), log });
	} finally {
		await upstream.drain();
		upstream.save();
		await upstream.close();
		for (const v of upstream.violations) log(`  FORBIDDEN ${v.case}: ${v.key}`);
	}
}

async function serve() {
	// Authoring aid: serve the parity build against a live recording proxy
	// (parity/runs/serve/upstream.json) until Ctrl-C, for manual inspection.
	const clock = oneClock();
	const outRoot = path.join(PARITY, 'runs', 'serve');
	fs.mkdirSync(outRoot, { recursive: true });
	const mode = has('replay') ? 'replay' : 'record';
	const upstream = await startUpstream({
		port: UP_PORT,
		mode,
		storePath: mode === 'replay' ? path.join(BASE, 'upstream.json') : path.join(outRoot, 'upstream.json'),
		forbid: FORBID,
		stable: STABLE,
		log,
	});
	upstream.setCase(flag('case') ?? 'serve');
	const site = await startSite({ clock, port: SITE_PORT, env: siteEnv(upstream.url, clock), log });
	log(`[serve] ${site.url} (clock ${clock}, upstream ${mode}); Ctrl-C to stop`);
	await new Promise((resolve) => process.once('SIGINT', resolve));
	await site.stop();
	upstream.save();
	await upstream.close();
}

function promote() {
	// Replaces baseline captures with a compare run's (a replayed capture of
	// the same build, upstream recordings and HARs), e.g. when the record's own
	// replay pass landed on the minority side of a race that consecutive
	// compare runs agree on, or after a determinism fix changed what a stable
	// render looks like. Recordings and HARs are kept as they are.
	// Per case: only the cases present in the run (narrowed further by
	// `--only`) are replaced, so a partial `compare --only ...` run can be
	// promoted without touching the rest of the baseline.
	const label = flag('label');
	if (!label) throw new Error('promote needs --label <compare run>');
	const src = path.join(PARITY, 'runs', label, 'actual');
	const only = flag('only')?.split(',').filter(Boolean);
	const promoted = new Set();
	for (const d of ['screens', 'snapshots']) {
		if (!fs.existsSync(path.join(src, d))) throw new Error(`no ${d} in ${src}`);
	}
	const caseOf = (f) => f.replace(/\.json$/, '').split('--')[0];
	const runCases = new Set(fs.readdirSync(path.join(src, 'snapshots')).map(caseOf));
	for (const c of runCases) if (!only || only.some((o) => c.includes(o))) promoted.add(c);
	if (!promoted.size) throw new Error(`no cases of runs/${label} match --only`);
	for (const d of ['screens', 'snapshots']) {
		const dst = path.join(BASE, d);
		fs.mkdirSync(dst, { recursive: true });
		for (const f of fs.readdirSync(dst)) if (promoted.has(caseOf(f))) fs.rmSync(path.join(dst, f));
		for (const f of fs.readdirSync(path.join(src, d)))
			if (promoted.has(caseOf(f))) fs.copyFileSync(path.join(src, d, f), path.join(dst, f));
	}
	const metaPath = path.join(BASE, 'meta.json');
	const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
	const entry = { label, at: new Date().toISOString(), cases: [...promoted].sort() };
	meta.promotedFrom = [
		...(Array.isArray(meta.promotedFrom) ? meta.promotedFrom : meta.promotedFrom ? [meta.promotedFrom] : []),
		entry,
	];
	fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
	log(`[promote] ${promoted.size} case(s) of the baseline replaced by runs/${label}/actual`);
}

// The draft-preview cases fetch a draft decofile from a local stand-in for
// the Studio decofile API (pages.json `draft`); it lives as long as this run.
const draftStub = ['record', 'compare', 'probe', 'serve'].includes(cmd)
	? await startDraftStub({ root: ROOT, draft: manifest.draft, log })
	: null;

if (cmd === 'record') await record();
else if (cmd === 'recompare') await recompare();
else if (cmd === 'promote') promote();
else if (cmd === 'serve') await serve();
else if (cmd === 'build') await buildOnly();
else if (cmd === 'probe') await probe();
else if (cmd === 'compare') await compare();
else {
	console.error(
		'usage: node parity/run.mjs <record|compare|probe|build|serve|promote> [--target url] [--only ids] [--label name] [--rebuild] [--no-build] [--upstream-passthrough] [--strict-upstream] [--strict]',
	);
	process.exit(2);
}
await draftStub?.close();
