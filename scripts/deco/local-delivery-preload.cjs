'use strict';

// Test and local-QA only: points @decocms/blocks at a local delivery fixture
// (scripts/deco/delivery-fixture.ts) instead of https://delivery.decocms.com, through the SDK's
// test-only delivery origin. Preload it into the storefront's server, with an absolute path,
// since FastStore runs Next from `.faststore`:
//
//   DECO_LOCAL_DELIVERY_ORIGIN=http://127.0.0.1:4102 \
//   NODE_OPTIONS="--require $PWD/scripts/deco/local-delivery-preload.cjs" yarn start
//
// Without DECO_LOCAL_DELIVERY_ORIGIN it does nothing. Never set it in a deploy.
const origin = process.env.DECO_LOCAL_DELIVERY_ORIGIN;
if (origin) globalThis[Symbol.for('decocms.blocks.test.deliveryOrigin')] = origin;
