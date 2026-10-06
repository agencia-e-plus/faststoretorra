# FastStore patches

The patches are tied to Core 4.4.0 and use patch-package's supported numbered sequence. `001+password-preview` lets a Deco draft session through the `*.vtex.app` password gate: a `?__draft=` value, `deco-draft` cookie (Deco CMS v8) or `__deco_draft` cookie (v7) shaped like a draft pointer (`<host[:port]>/<path>@<version>`), so `?__draft=off` or junk never bypasses; its unchanged context now includes the method and development-mode condition so an already-applied patch cannot match its own inserted `return false` branch. `002+critical-css` contains only the opt-in configuration forwarding below.

## Optional Pages Router critical CSS forwarding

The installed Core 4.4.0 `next.config.js` builds its own `experimental` object and drops a store's `experimental.optimizeCss` setting. Its Next.js 16.2.11 Pages Router renderer already supports that option through the built-in HTML postprocessor.

The added three-line hunk forwards the setting only when the store explicitly enables it. With no setting, Core's previous configuration is preserved. `discovery.config.js` opts this store into the experiment with `optimizeCss: true`; set it to `false` or remove that entry and rebuild to disable.

Supported project configuration, section overrides and project-source import changes were checked first. They do not expose the Next HTML postprocessor. The first registry experiment reduced JavaScript delivery but left four blocking stylesheets. The extension leaves the router, templates, native component registrations, full stylesheets and analytics intact.

The Node renderer requires a CommonJS constructor at `critters`. The exact alias `critters: npm:beasties@0.5.4` supplies the maintained compatible processor; both lockfiles record it. Next supplies `preload: 'media'`, `fonts: false` and a no-JavaScript stylesheet fallback. Full source stylesheets are retained for interactions and client navigation.

Tailwind's existing `--optimize` pass is required before extraction: the unoptimized Tailwind 4 output contains native nesting that the document selector matcher cannot resolve. Both one-shot and watch generation use the same flag, and `src/styles.generated.css` is regenerated through that command. No theme source or design tokens are changed.

Bun 1.4.0 exports this alias with a `beasties@npm:…` key, which Yarn 1.22.22 frozen installation rejects because the requested package is `critters`. `scripts/normalize-yarn-aliases.cjs` corrects direct alias keys from the manifest during `postinstall`; it leaves a valid Yarn lockfile unchanged. The hook runs that normalizer only when its source file is available, so an isolated dependency layer containing the manifest, committed lockfile and patches can still install. It does not suppress normalization errors or patch failures. Clean Bun installation and Yarn frozen installation plus `postinstall` are checked separately.

Remove this forwarding hunk when an upstream FastStore version forwards the option through a supported configuration path, or remove the experiment and alias if it is not retained. Recheck the installed Next postprocessor, patch application, build output, full/no-JavaScript styling, client navigation and preview behavior whenever upgrading FastStore/Next/Beasties.

The project build command applies the patches with `--error-on-fail` before FastStore generates `.faststore/`. A successful remote dependency install did not deliver the forwarding hunk in the first preview; applying only in `postinstall` was insufficient. The CLI copies its installed Core template during generation, so build-time application makes that prerequisite explicit without editing generated files or CI/deployment rules. Pristine Core, Core with the old password-only patch, and Core with both previous hunks were each checked with two consecutive applications; each retains exactly one password declaration and one CSS-forwarding entry.

Evidence, limitations and experiment decisions are tracked in [the performance record](../docs/performance/incremental-homepage-2026-09-15.md).

## Next.js preview hook (`scripts/patch-next-preview-hook.cjs`)

Not a patch-package file: Next 16.2.11's Pages Router runtimes (`next/dist/compiled/next-server/pages.runtime.{dev,prod}.js`) are a few minified lines of ~100 KB each, so a `.patch` would be ~550 KB of unreviewable diff. The script inserts one statement after `tryGetPreviewData`'s per-request memo in both files (`globalThis.__decoTryGetPreviewData?.(req, res)`, returned unless `undefined`), is idempotent, and throws when the anchor is missing. It runs in `postinstall` (after patch-package) and in `build`. FastStore builds with webpack, so the turbo runtimes are untouched. Recheck the anchor on every FastStore/Next upgrade. See `src/server/deco-draft-next-patch.ts` for why the hook is needed.
