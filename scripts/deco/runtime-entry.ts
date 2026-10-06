// What scripts/deco/build-runtime.ts bundles into src/server/vendor/deco-cms.cjs: the
// @decocms/blocks SDK the adapter needs plus the site's block map. FastStore only compiles
// some store folders, so neither `node_modules/@decocms/blocks` nor `.deco/` can be imported
// from src/server directly; the adapter `require`s this bundle instead.
//
// The content itself is not bundled here: build-runtime.ts writes it next to this bundle
// (`deco-blocks.json`, `deco-content.json`) from the module `deco content` generates.
export { createCMS, parseDraftPointer } from '@decocms/blocks';
export { default as blocks } from '../../.deco/index';
