/**
 * Builds and serves the store for the harness.
 *
 * - The build is the store's own `bun run build`, step by step:
 *   `patch-package --error-on-fail`, `node scripts/patch-next-preview-hook.cjs`
 *   (v8 only: the Next preview hook drafts need), `node scripts/deco/build-runtime.ts`
 *   (the vendored Deco runtime, the decofile, the redirect table and the
 *   skip-lazy defaults), then `faststore build` (which generates `.faststore/`
 *   and runs `next build --webpack` inside it). Between the last two steps the
 *   harness re-derives `src/server/vendor/deco-blocks.json` from the git index
 *   when the working tree cannot hold every saved block (see
 *   `restoreCaseCollidingBlocks`).
 * - Every step runs with NODE_OPTIONS "--require parity/runtime/node-shim.cjs",
 *   so build-time prerendering (getStaticProps of the pages FastStore
 *   prerenders) and runtime SSR fetch through the same record/replay proxy,
 *   under a frozen clock and a seeded Math.random.
 * - Clocks: the store's content is date-gated (banner/mosaic `start`/`end`
 *   windows), and SSG output bakes the build-time clock in, so each clock in
 *   `manifest.clocks` gets its own build. `.faststore/.next` of each clock is
 *   kept in `parity/.build/<clock>/next-pristine`.
 * - ISR: FastStore's pages are SSG + ISR; Next writes pages it renders on
 *   demand back into `.next`. Every start restores the clock's pristine copy
 *   first (an APFS copy-on-write clone on macOS), so every run starts from the
 *   exact build output, like a fresh deploy.
 * - The site is served by `next start` inside `.faststore/` (what
 *   `faststore start` serves), as `localhost`.
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** repo root (the store) */
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const REPO = ROOT;
const FS_DIR = path.join(ROOT, '.faststore');
const NEXT_DIR = path.join(FS_DIR, '.next');
const BUILD_DIR = path.join(ROOT, 'parity/.build');
const SHIM = path.join(ROOT, 'parity/runtime/node-shim.cjs');
export const SERVER_LOG = path.join(ROOT, 'parity/.server.log');

const pristineOf = (clock) => path.join(BUILD_DIR, clock, 'next-pristine');
const markerOf = (clock) => path.join(BUILD_DIR, clock, 'build.json');

function childEnv(extra) {
	const env = { ...process.env, ...extra };
	env.PATH = [path.join(ROOT, 'node_modules/.bin'), env.PATH ?? ''].join(path.delimiter);
	env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --require ${SHIM}`.trim();
	return env;
}

// Async on purpose: the record/replay proxy runs in this process, so a
// spawnSync here would block its event loop and every build-time fetch routed
// to it would hang.
function run(cmd, args, env, log, cwd = ROOT) {
	log(`[server] $ ${cmd} ${args.join(' ')}`);
	return new Promise((resolve, reject) => {
		const child = spawn(cmd, args, { cwd, stdio: 'inherit', env });
		child.on('error', reject);
		child.on('exit', (code, signal) => {
			if (code === 0) resolve();
			else reject(new Error(`${cmd} ${args.join(' ')} failed (${code ?? signal})`));
		});
	});
}

/**
 * Copies a build tree. On macOS (APFS) `cp -c` makes copy-on-write clones:
 * instant and no extra disk. Elsewhere, rsync.
 */
async function copyTree(from, to, log) {
	if (process.platform === 'darwin') await run('cp', ['-cR', from, to], process.env, log);
	else await run('rsync', ['-a', '--delete', `${from}/`, `${to}/`], process.env, log);
}

/**
 * Saved blocks whose file names differ only by letter case cannot coexist on
 * a case-insensitive file system (macOS default): the working tree holds one
 * file, so `build-runtime.ts` (which reads `.deco/blocks/` from disk) bundles
 * one block under one of the two names and the other block is silently gone.
 * Production builds on Linux, where both exist. To record what production
 * serves, the decofile is rebuilt here from the disk files plus, for every
 * case-colliding name, the blob in the git index. Same key order and the same
 * prettier formatting as build-runtime.ts. A no-op when nothing collides.
 * Returns the colliding names (recorded in the build marker).
 *
 * Historical: it mattered for the v7 baseline (recorded from a commit that had
 * the pair). The v8 branch deleted the unreferenced capital-C block and
 * build-runtime.ts now refuses a case-colliding pair, so on v8 this is always
 * a no-op. Kept so the baseline can still be re-recorded from the v7 commit.
 */
async function restoreCaseCollidingBlocks(log) {
	const ls = execFileSync('git', ['ls-files', '-s', '--', '.deco/blocks'], { cwd: ROOT, encoding: 'utf8' });
	const indexed = new Map();
	for (const line of ls.split('\n').filter(Boolean)) {
		const [meta, file] = line.split('\t');
		if (file.endsWith('.json')) indexed.set(path.basename(file), meta.split(' ')[1]);
	}
	const byLower = new Map();
	for (const f of indexed.keys()) byLower.set(f.toLowerCase(), [...(byLower.get(f.toLowerCase()) ?? []), f]);
	const colliding = new Set([...byLower.values()].filter((l) => l.length > 1).flat());
	if (!colliding.size) return [];
	log(`[server] case-colliding saved blocks (taken from the git index): ${[...colliding].join(', ')}`);
	const dir = path.join(ROOT, '.deco/blocks');
	const files = new Set(fs.readdirSync(dir).filter((f) => f.endsWith('.json')));
	for (const f of colliding) files.add(f);
	const blockId = (filename) => {
		const stem = filename.replace(/\.json$/, '');
		try {
			return decodeURIComponent(stem);
		} catch {
			return stem;
		}
	};
	const blocks = {};
	for (const f of [...files].sort()) {
		const text = colliding.has(f)
			? execFileSync('git', ['cat-file', 'blob', indexed.get(f)], {
					cwd: ROOT,
					encoding: 'utf8',
					maxBuffer: 1 << 28,
				})
			: fs.readFileSync(path.join(dir, f), 'utf8');
		blocks[blockId(f)] = JSON.parse(text);
	}
	const { createRequire } = await import('node:module');
	const prettier = createRequire(path.join(ROOT, 'package.json'))('prettier');
	const out = path.join(ROOT, 'src/server/vendor/deco-blocks.json');
	const formatted = await prettier.format(JSON.stringify(blocks), {
		...(await prettier.resolveConfig(out)),
		parser: 'json',
	});
	fs.writeFileSync(out, formatted);
	log(`[server] wrote ${Object.keys(blocks).length} block(s) to ${path.relative(ROOT, out)}`);
	return [...colliding].sort();
}

/** Production build (the store's `bun run build`) with every fetch going through the proxy. */
export async function build({ clock, env, log }) {
	log(`[server] building for clock "${clock}" (patch-package, deco runtime, faststore build) ...`);
	fs.rmSync(markerOf(clock), { force: true });
	const e = childEnv({ ...env, NODE_ENV: 'production' });
	await run('patch-package', ['--error-on-fail'], e, log);
	// v8 only (the v7 baseline commit has no such script): the hook ?__draft= needs in Next's runtimes.
	if (fs.existsSync(path.join(ROOT, 'scripts/patch-next-preview-hook.cjs'))) {
		await run('node', ['scripts/patch-next-preview-hook.cjs'], e, log);
	}
	await run('node', ['scripts/deco/build-runtime.ts'], e, log);
	const colliding = await restoreCaseCollidingBlocks(log);
	// `faststore build` deletes and regenerates .faststore itself.
	await run('faststore', ['build'], e, log);
	const pristine = pristineOf(clock);
	fs.rmSync(pristine, { recursive: true, force: true });
	fs.mkdirSync(path.dirname(pristine), { recursive: true });
	await copyTree(NEXT_DIR, pristine, log);
	const buildId = fs.readFileSync(path.join(NEXT_DIR, 'BUILD_ID'), 'utf8').trim();
	fs.writeFileSync(
		markerOf(clock),
		JSON.stringify({
			builtAt: new Date().toISOString(),
			clock,
			now: env.PARITY_NOW,
			buildId,
			caseCollidingBlocks: colliding,
		}) + '\n',
	);
	// The site's own `.faststore/` (sources + node_modules links) is shared by
	// every clock; only `.next` differs.
}

export function isBuilt(clock) {
	return fs.existsSync(markerOf(clock)) && fs.existsSync(pristineOf(clock)) && fs.existsSync(FS_DIR);
}

export function buildInfo(clock) {
	return isBuilt(clock) ? JSON.parse(fs.readFileSync(markerOf(clock), 'utf8')) : null;
}

const children = new Set();
export function killChildren() {
	for (const pid of children) {
		try {
			process.kill(-pid, 'SIGKILL');
		} catch {}
	}
}

export async function startSite({ clock, port, env, log }) {
	if (!isBuilt(clock))
		throw new Error(
			`no parity build for clock "${clock}" (parity/.build missing); run parity:record or pass --rebuild`,
		);
	// A stale server on the port would silently answer instead of this build.
	const busy = await fetch(`http://localhost:${port}/`, { redirect: 'manual' }).then(
		() => true,
		() => false,
	);
	if (busy) throw new Error(`port ${port} is already in use (stale parity server?); stop it first`);
	// Fresh-deploy state: drop every ISR page a previous run wrote.
	fs.rmSync(NEXT_DIR, { recursive: true, force: true });
	await copyTree(pristineOf(clock), NEXT_DIR, () => {});
	// cwd = .faststore: @faststore/core loads its GraphQL typeDefs from
	// `${process.cwd()}/@generated` at runtime; from the repo root the store's
	// schema extensions are missing and every product query fails.
	const child = spawn(path.join(ROOT, 'node_modules/.bin/next'), ['start', '-p', String(port)], {
		cwd: FS_DIR,
		detached: true,
		stdio: ['ignore', 'pipe', 'pipe'],
		env: childEnv({ ...env, NODE_ENV: 'production' }),
	});
	children.add(child.pid);
	const logFile = fs.createWriteStream(SERVER_LOG, { flags: 'a' });
	logFile.write(`\n===== next start (${clock}) ${new Date().toISOString()} =====\n`);
	child.stdout.pipe(logFile);
	child.stderr.pipe(logFile);
	const url = `http://localhost:${port}`;
	const deadline = Date.now() + 120_000;
	let up = false;
	while (Date.now() < deadline) {
		if (child.exitCode != null) throw new Error(`next start exited (${child.exitCode}); see parity/.server.log`);
		try {
			// A public static file proves the server is listening without rendering
			// a page (a render would consume upstream recordings outside a case).
			const r = await fetch(`${url}/robots.txt`);
			if (r.status) {
				up = true;
				break;
			}
		} catch {}
		await new Promise((r) => setTimeout(r, 500));
	}
	if (!up) throw new Error('next start did not come up in 120s; see parity/.server.log');
	log(`[server] up at ${url} (clock ${clock})`);
	return {
		url,
		async stop() {
			try {
				process.kill(-child.pid, 'SIGTERM');
			} catch {}
			await new Promise((r) => setTimeout(r, 1000));
			try {
				process.kill(-child.pid, 'SIGKILL');
			} catch {}
			children.delete(child.pid);
		},
	};
}
