'use client';

import { NextSeo } from 'next-seo';

/**
 * Emits `<meta name="robots" content="noindex, nofollow">` for the current page.
 *
 * The page `<head>` in this storefront is rendered by @faststore/core (next-seo),
 * which has no per-page noindex input, so a page flagged with `seo.noIndexing`
 * in the CMS gets this section injected by the deco adapter
 * (`src/server/deco-cms-adapter.ts`). It is never added by hand in the editor —
 * the editor only toggles the "No Indexing" field inside the SEO block.
 *
 * Same next-seo technique already used for filtered PLPs in
 * `src/components/sections/search-result/SearchResult.tsx`.
 */
export const NoIndex = () => {
	return <NextSeo noindex nofollow />;
};
