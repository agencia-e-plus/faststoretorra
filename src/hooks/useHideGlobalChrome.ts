import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { normalizeHideOnPaths, shouldHideGlobalChrome, type HideOnPathInput } from '../sdk/layout/hide-global-chrome';

/**
 * Whether the current URL is in the CMS `hideOnPaths` list for Header/Footer.
 *
 * Same SSR/hydration pattern as `useMatcherContext`: prefer router `asPath` on the
 * first paint (known during `getStaticProps`), then sync from `window` after mount.
 */
export function useHideGlobalChrome(hideOnPaths?: HideOnPathInput[] | null): boolean {
	const paths = normalizeHideOnPaths(hideOnPaths);
	const router = useRouter();
	const [clientPath, setClientPath] = useState<string | null>(null);

	useEffect(() => {
		const read = () => setClientPath(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	if (!paths.length) return false;

	const routerPath = router?.asPath ? router.asPath.split(/[?#]/)[0] : '';
	return shouldHideGlobalChrome(clientPath ?? routerPath, paths);
}
