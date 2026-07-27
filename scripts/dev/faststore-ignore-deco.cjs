'use strict';

// Dev-only shim, preloaded via `node -r` in the `start:faststore` script (it wraps the
// FastStore CLI's own process, NOT its children — `-r` is a Node flag, so `predev`/`next dev`
// spawned by FastStore do not inherit it, which is exactly where the chokidar watcher lives).
//
// `faststore dev` runs a chokidar watcher over the whole repo and calls `generate()` on ANY
// file change. `generate()` rewrites a build-time stamp into `.faststore` and re-copies `src/`,
// which forces Next to recompile the entire app (~2000 modules, several seconds).
//
// Editing CMS content under `.deco/` does NOT need that: the Deco CMS adapter watches
// `.deco/blocks` itself (src/server/deco-cms-adapter.ts), swaps the content in memory, keeps
// `.deco/blocks.gen.json` in sync for the CMS editor, and reloads the browser over SSE. So we
// teach FastStore's chokidar to ignore `.deco`, and content edits stop triggering the recompile
// while code edits under `src/` still rebuild normally.
//
// This runs in the FastStore CLI process (Node, honours NODE_OPTIONS) before it requires
// chokidar; the shared require cache means the wrapped `watch` is what `dev.js` picks up. It is
// only wired into the dev script — `faststore build` never loads it, so production is untouched.
// If a future FastStore drops chokidar this quietly no-ops (you just get the recompile back).

try {
	const chokidar = require('chokidar');
	const originalWatch = chokidar.watch;
	if (typeof originalWatch !== 'function') {
		throw new Error('chokidar.watch is not a function');
	}

	// Match a `.deco` path segment whether chokidar hands us an absolute or a cwd-relative path.
	const isDecoPath = (candidate) => typeof candidate === 'string' && /(^|[\\/])\.deco([\\/]|$)/.test(candidate);

	chokidar.watch = function patchedWatch(paths, options = {}) {
		const existing = options.ignored;
		const ignored = existing == null ? [] : Array.isArray(existing) ? existing.slice() : [existing];
		ignored.push(isDecoPath);
		return originalWatch.call(this, paths, { ...options, ignored });
	};

	console.log('[deco-dev] FastStore watcher will ignore .deco (live edits handled by the CMS adapter)');
} catch (error) {
	console.warn(
		'[deco-dev] could not patch chokidar to ignore .deco; block edits may still trigger a Next recompile:',
		error && error.message ? error.message : error,
	);
}
