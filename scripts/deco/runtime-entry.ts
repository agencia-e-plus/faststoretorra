// What scripts/deco/build-runtime.ts bundles into src/server/vendor/deco-cms.cjs: the
// @decocms/blocks SDK the adapter needs plus the site's block map. FastStore only compiles some
// store folders, so neither `node_modules/@decocms/blocks` nor `.deco/` can be imported from
// src/server directly; the adapter `require`s this bundle instead (src/server/deco-runtime.ts
// types it). No content is bundled: `createCMS({ site })` reads the hosted release at runtime.
export { createCMS, matchRoute, parseDraftPointer } from '@decocms/blocks';
export { isRevisionId } from '@decocms/blocks/protocol';
export { default as blocks } from '../../.deco/index';
