// Builds what the FastStore server needs from Deco CMS v8 at runtime:
// - src/server/vendor/deco-cms.cjs: the @decocms/blocks SDK and the block map (.deco/index.ts),
//   bundled because FastStore compiles only some store folders (scripts/deco/runtime-entry.ts).
//   No content: the adapter reads the hosted release at runtime (createCMS({ site })).
// - src/server/skip-lazy.generated.json: the sections whose schema defaults
//   `skipLazyLoadingSection` to true, so they render on the server when content omits the flag.
// It also reports saved blocks whose names differ only by letter case: a warning, since pages render
// the hosted release and not this folder, and a failure with `--strict` (`yarn deco:check`).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { build } from 'esbuild';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const outfile = path.join(projectRoot, 'src/server/vendor/deco-cms.cjs');
const blocksDir = path.join(projectRoot, '.deco/blocks');
const schemaSource = path.join(projectRoot, '.deco/schema.gen.json');
const skipLazyOutfile = path.join(projectRoot, 'src/server/skip-lazy.generated.json');

function blockId(filename: string): string {
	const stem = filename.replace(/\.json$/, '');
	try {
		return decodeURIComponent(stem);
	} catch {
		return stem;
	}
}

// Saved blocks whose names differ only by letter case can't coexist on a case-insensitive disk
// (macOS default): git checks out one file for both, so publishing the folder from such a disk
// silently loses one. On macOS the working tree can't show the duplicate, so the git index is
// checked too. The build only warns: v7's editor may still commit to this folder until editors move
// to Studio, and nothing here feeds the pages any more.
async function checkNoCaseOnlyDuplicates(strict: boolean): Promise<void> {
	const names = new Set((await readdir(blocksDir)).filter((f) => f.endsWith('.json')));
	try {
		const indexed = execFileSync('git', ['ls-files', '-z', '--', '.'], { cwd: blocksDir, encoding: 'utf8' });
		for (const file of indexed.split('\0')) if (file.endsWith('.json') && !file.includes('/')) names.add(file);
	} catch {
		// Not a git checkout (a deploy tarball): the disk listing is all there is.
	}
	const byLower = new Map<string, string[]>();
	for (const name of Array.from(names)) {
		const key = blockId(name).toLowerCase();
		byLower.set(key, [...(byLower.get(key) ?? []), name]);
	}
	const clashes = Array.from(byLower.values()).filter((list) => list.length > 1);
	if (!clashes.length) return;
	const message = `deco runtime: saved blocks whose names differ only by letter case: ${clashes
		.map((list) => list.join(' / '))
		.join('; ')}. Rename or delete one (and update its references) before publishing .deco/blocks.`;
	if (strict) throw new Error(message);
	console.warn(message);
}

/**
 * Block name -> the v7 section type its descriptor names, read from the block map itself: the
 * bundle just built exports it, and calling a section block returns its descriptor
 * (`{ component, props }`). Reading the registrations, not the source text or a naming convention,
 * keeps the defaults right if a block is ever renamed with an alias.
 */
function sectionComponentsByBlock(): Map<string, string> {
	const { blocks } = createRequire(import.meta.url)(outfile) as { blocks: Record<string, unknown> };
	const byBlock = new Map<string, string>();
	for (const [name, block] of Object.entries(blocks)) {
		if (typeof block !== 'function') continue;
		const descriptor = (block as (props: object) => unknown)({});
		const component = (descriptor as { component?: unknown } | null)?.component;
		if (typeof component === 'string') byBlock.set(name, component);
	}
	return byBlock;
}

/** The FastStore section key a v7 type name renders (the adapter's `sectionName`). */
const sectionName = (component: string): string => /^site\/sections\/(.+)\.tsx$/.exec(component)?.[1] ?? component;

// `deco schema` keys a block's props as `base64(<block name>)@Props`.
async function buildSkipLazyDefaults(): Promise<void> {
	const byBlock = sectionComponentsByBlock();
	if (byBlock.size === 0) throw new Error(`deco runtime: no section blocks found in ${outfile}`);
	const schema = JSON.parse(await readFile(schemaSource, 'utf8')) as {
		schema?: { definitions?: Record<string, { properties?: Record<string, { default?: unknown }> }> };
	};
	const found = new Set<string>();
	for (const [key, definition] of Object.entries(schema.schema?.definitions ?? {})) {
		if (!key.endsWith('@Props')) continue;
		if (definition?.properties?.skipLazyLoadingSection?.default !== true) continue;
		const block = Buffer.from(key.slice(0, -'@Props'.length), 'base64').toString('utf8');
		const component = byBlock.get(block);
		if (component) found.add(sectionName(component));
	}
	const names = Array.from(found).sort();
	await writeFile(skipLazyOutfile, `${JSON.stringify(names, null, '\t')}\n`);
	console.log(
		`deco runtime: wrote ${names.length} skipLazy schema default(s) to ${path.relative(projectRoot, skipLazyOutfile)}`,
	);
}

async function main(): Promise<void> {
	await checkNoCaseOnlyDuplicates(process.argv.includes('--strict'));
	await mkdir(path.dirname(outfile), { recursive: true });
	await build({
		banner: { js: '// Generated by scripts/deco/build-runtime.ts. Do not edit manually.' },
		bundle: true,
		entryPoints: [path.join(import.meta.dirname, 'runtime-entry.ts')],
		external: ['react', 'react-dom'],
		format: 'cjs',
		logLevel: 'warning',
		minify: false,
		outfile,
		platform: 'node',
		sourcemap: false,
		// FastStore transpiles the server bundle through Babel when coverage instrumentation is on,
		// and that setup can't parse ES2022 class private members: downlevel the syntax.
		target: 'es2020',
	});
	console.log(`deco runtime: bundled ${path.relative(projectRoot, outfile)} (SDK + block map, no content)`);
	await buildSkipLazyDefaults();
}

void main().catch((error) => {
	console.error(error);
	process.exit(1);
});
