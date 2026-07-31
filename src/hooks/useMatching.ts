import { useEffect, useState } from 'react';

import { filterMatching, Matchable } from '../sdk/matcher';
import { Product } from '../sdk/vtex/product';
import { useDevice } from './useDevice';

/**
 * Filters CMS items by matcherConfig.
 *
 * Runs synchronously on SSR/first paint (date + product/cluster/category when
 * `product` is provided). Pathname starts empty to keep hydration aligned with
 * the server; URL matchers refresh after mount via popstate-aware effect.
 */
export const useMatching = <T extends Matchable>(array: Array<T> | undefined, product?: Product): Array<T> => {
	const { isMobile } = useDevice();
	const [pathname, setPathname] = useState('');

	useEffect(() => {
		const read = () => setPathname(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return filterMatching(array, {
		currentUrl: pathname,
		isMobile,
		product,
	});
};
