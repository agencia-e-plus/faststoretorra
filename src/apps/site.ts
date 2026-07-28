/**
 * Site app — the top-level configuration block for the storefront.
 *
 * `.deco/blocks/site.json` carries `__resolveType: "site/apps/site.ts"`, so
 * this file's PATH (`src/apps/site.ts` → block key `site/apps/site.ts`) is what
 * makes the site-wide settings form editable in the Deco CMS ("Conteúdo → Site").
 * Mirrors deco-sites/faststore-fila's bridge.
 *
 * Two differences from fila:
 *   1. We do NOT depend on `@decocms/apps-website`; the standard website fields
 *      are declared locally in `WebsiteProps` below.
 *   2. The blocks CLI runs with `--skip-apps` (see scripts/deco/generate.ts), so
 *      this app's schema is not discovered automatically. It is injected into
 *      `.deco/meta.gen.json` by scripts/finalize-deco-meta.ts from
 *      scripts/deco/site-app.schema.json — keep the `Props` shape here and that
 *      JSON schema in sync.
 *
 * The runtime does NOT resolve this app today — pages render from `.deco/blocks`
 * + FastStore section loaders (see src/server/deco-cms-adapter.ts). This exists
 * so the site settings form is editable in the CMS.
 */

/** A Cache-Control directive carried by `caching.directives`. */
interface CachingDirective {
	name: 'stale-while-revalidate' | 'max-age';
	value: number;
}

/** Scripts injected into <head>/<body> for an A/B test variant. */
interface AbTestingScripts {
	includes?: { src: string }[];
}

/**
 * Standard Deco website app fields (declared locally — see file header).
 * Loosely typed on purpose: the runtime does not resolve this app, so these
 * exist to document the settings form, not to be consumed at request time.
 */
interface WebsiteProps {
	/** @title Routes Map */
	routes?: unknown[];
	/** @title Global Sections */
	global?: unknown[];
	/** @title Error Page */
	errorPage?: unknown;
	/** @title Caching configuration of pages */
	caching?: {
		enabled?: boolean;
		directives?: CachingDirective[];
	};
	/**
	 * @title Global Async Rendering (Deprecated)
	 * @deprecated
	 */
	firstByteThresholdMS?: boolean;
	/** @title Avoid redirecting to editor */
	avoidRedirectingToEditor?: boolean;
	/** @title AB Testing */
	abTesting?: {
		enabled?: boolean;
		name?: string;
		matcher?: unknown;
		urlToRunAgainst?: string;
		replaces?: unknown[];
		includeScriptsToHead?: AbTestingScripts;
		includeScriptsToBody?: AbTestingScripts;
	};
	/** @title Flavor */
	flavor?: { framework: 'fresh' } | { framework: 'htmx' };
	/** @title Seo */
	seo?: Record<string, unknown>;
	/** @title Theme */
	theme?: unknown;
	sendToClickHouse?: boolean;
	/** @title Default Image Quality */
	defaultImageQuality?: string;
	/** @title Disable image/asset proxy for this site */
	disableProxy?: boolean;
	/** @title Whilelist URL Patterns */
	whilelistURLs?: string[];
}

/** Commerce platform binding carried by the decofile's `commerce` field. */
export interface CommerceConfig {
	/**
	 * @title Plataforma de e-commerce
	 * @description Plataforma usada pela loja (ex: vtex). Preenchido na configuração inicial — não altere.
	 */
	platform?: string;
}

/** @title Site */
export interface Props extends WebsiteProps {
	/**
	 * @title Integração de e-commerce
	 * @description Plataforma de e-commerce conectada à loja. Preenchido na configuração inicial — não altere.
	 */
	commerce?: CommerceConfig;

	/**
	 * @title Plataforma de e-commerce
	 * @description Plataforma usada pela loja (ex: vtex). Preenchido na configuração inicial — não altere.
	 */
	platform?: string;

	/**
	 * @title Termos de busca ocultos
	 * @description Palavras que não devem aparecer nas sugestões da busca. Use uma linha por termo.
	 */
	hiddenTerms?: string[];
}

/**
 * Default export for the app bridge — returns the block props as app state
 * (same shape as fila's site bridge). The runtime does not resolve this app
 * today; this exists so the settings form is editable in the CMS.
 */
export default function Site(props: Props) {
	return { state: props };
}
