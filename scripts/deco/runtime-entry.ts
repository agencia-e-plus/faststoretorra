import { URLPattern } from 'urlpattern-polyfill';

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

export { registerSections, resolveDecoPage, setBlocks, withBlocksOverride } from '@decocms/blocks/cms';
