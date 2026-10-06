/**
 * Adds one hook to Next's compiled Pages Router runtime so the site can answer
 * `tryGetPreviewData` (see src/server/deco-draft-next-patch.ts).
 *
 * Why a patch: FastStore pages are SSG, and its CLI forbids middleware/proxy and
 * `/api` routes, so the only point where a request can switch a static page to
 * a per-request `getStaticProps` is Next's `tryGetPreviewData`. Next serves pages
 * from `next/dist/compiled/next-server/pages.runtime.{dev,prod}.js`, and each
 * bundles its own copy of that function, which no `require.cache` swap reaches.
 *
 * The hook goes right after the function's per-request memo:
 * `globalThis.__decoTryGetPreviewData?.(req, res)`, and its result is returned
 * unless it is `undefined`. Unset, Next behaves exactly as before.
 *
 * Why a script and not a patch-package file: the runtime is a few minified lines
 * of ~100 KB each, so a .patch would be ~550 KB of unreviewable diff. This edit is
 * idempotent and fails the install/build when Next's code no longer has the
 * anchor (re-check it whenever FastStore bumps Next). FastStore builds use
 * webpack (`next build --webpack`), so the turbo runtimes are left alone.
 */
const fs = require('node:fs');
const path = require('node:path');

const MARK = '__decoTryGetPreviewData';
const EDITS = {
	'pages.runtime.prod.js': {
		anchor: 'if(a.PW in e)return e[a.PW];',
		insert: `{let d=globalThis.${MARK}?.(e,t);if(void 0!==d)return d}`,
	},
	'pages.runtime.dev.js': {
		anchor: 'if(___rspack_import_0.SYMBOL_PREVIEW_DATA in req)return req[___rspack_import_0.SYMBOL_PREVIEW_DATA];',
		insert: `{let decoPreviewData=globalThis.${MARK}?.(req,res);if(void 0!==decoPreviewData)return decoPreviewData}`,
	},
};

const dir = path.join(path.dirname(require.resolve('next/package.json')), 'dist/compiled/next-server');

for (const [file, { anchor, insert }] of Object.entries(EDITS)) {
	const target = path.join(dir, file);
	const source = fs.readFileSync(target, 'utf8');
	if (source.includes(MARK)) continue;
	const count = source.split(anchor).length - 1;
	if (count !== 1) {
		throw new Error(
			`[patch-next-preview-hook] expected one tryGetPreviewData memo in ${file}, found ${count}; ` +
				'Next changed: update scripts/patch-next-preview-hook.cjs',
		);
	}
	fs.writeFileSync(target, source.replace(anchor, anchor + insert));
	console.log(`[patch-next-preview-hook] patched ${file}`);
}
