// Overrides @faststore/core's default no-op redirect matcher
// (src/customizations/src/redirects/index.ts). FastStore's getRedirect() (src/sdk/redirects)
// calls this from the catch-all page routes' getStaticProps before falling back to VTEX's
// redirect-evaluate API, so a hit here issues the redirect at page-resolution time.
//
// The rules are the Deco CMS release's `Redirects` block, held in memory by
// src/server/deco-redirects.ts (read once per revision, never bundled). getStaticProps has no
// query string, so rules match on the pathname.
import { matchRedirect } from '../server/deco-redirects';

interface MatcherArgs {
	pathname: string;
}

interface MatcherReturn {
	destination: string;
	permanent?: boolean;
}

export function matcher({ pathname }: MatcherArgs): MatcherReturn | null {
	if (typeof window === 'undefined') {
		// Installed by src/components/index.tsx on every page; idempotent, so a getStaticProps that
		// runs before any page module loaded it still starts the rules' first load.
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		require('../server/deco-cms-adapter').installDecoCmsAdapter();
	}
	return matchRedirect(pathname);
}
