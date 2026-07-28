/**
 * Site app — sections rendered on top of every storefront page.
 *
 * `.deco/blocks/site.json` carries `__resolveType: "site/apps/site.ts"`, so
 * this file's PATH (`src/apps/site.ts` → block key `site/apps/site.ts`) is what
 * makes the "Conteúdo → Site" settings form editable in the Deco CMS.
 *
 * The blocks CLI runs with `--skip-apps` (see scripts/deco/generate.ts), so this
 * app is never discovered automatically — its schema is injected into
 * `.deco/meta.gen.json` by scripts/finalize-deco-meta.ts. The `globalSections`
 * picker there is filled from the live sections union, so it offers exactly the
 * same sections as a page editor.
 *
 * These sections DO render: src/server/deco-cms-adapter.ts reads `globalSections`
 * from this block, resolves them through the Deco runtime (loaders, layout and
 * multivariate resolve just like a real page) and prepends them to every page it
 * serves to FastStore.
 */

/** A resolvable Deco section reference — `__resolveType` plus its props. */
export type Section = { __resolveType: string } & Record<string, unknown>;

/** @title Site */
export interface Props {
	/**
	 * @title Seções globais
	 * @description Seções renderizadas no topo de todas as páginas da loja.
	 */
	globalSections?: Section[];
}

/**
 * Default export for the app bridge — returns the block props as app state.
 * The rendering itself is done by the FastStore adapter (see file header).
 */
export default function Site(props: Props) {
	return { state: props };
}
