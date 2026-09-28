import { URLPattern } from 'urlpattern-polyfill';

import { registerBuiltinMatchers } from '@decocms/blocks/matchers/builtins';

// `@decocms/blocks` matches CMS page paths with the URLPattern Web API. It is a
// global on Node >= 24 (the version pinned in `package.json` "volta"), but the
// FastStore dev/build server can be launched under an older Node, in which case
// the runtime throws instead of matching pages. Install the polyfill when the
// global is missing so path matching works regardless of the launcher's Node.
// `matchPath` reads URLPattern lazily at request time, so assigning it here —
// after the re-exported module has been initialised — is early enough.
if (typeof (globalThis as { URLPattern?: unknown }).URLPattern === 'undefined') {
	(globalThis as { URLPattern?: unknown }).URLPattern = URLPattern;
}

// Pathname / multi / host / … — required for Match on `site.globalSections`.
// Without these, `website/matchers/pathname.ts` logs "Unknown matcher" and
// always fails, so a global mosaic gated to `/dia-das-criancas$` + `/infantil$`
// never appears on those URLs.
registerBuiltinMatchers();

export {
	registerSections,
	resolveDecoPage,
	resolvePageSections,
	setBlocks,
	withBlocksOverride,
} from '@decocms/blocks/cms';
