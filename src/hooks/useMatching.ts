'use client';

import { useEffect, useState } from 'react';

import { filterMatching, Matchable, MatcherContext } from '../sdk/matcher';
import { Product } from '../sdk/vtex/product';
import { useDevice } from './useDevice';

/**
 * Matcher context for the current request/navigation.
 *
 * Pathname starts empty to keep hydration aligned with the server; URL matchers
 * refresh after mount via the popstate-aware effect. Exposed so a section can
 * evaluate more than one list against the same context (e.g. the slides of every
 * matched group) without calling a hook per list.
 */
export const useMatcherContext = (product?: Product): MatcherContext => {
	const { isMobile } = useDevice();
	const [pathname, setPathname] = useState('');

	useEffect(() => {
		const read = () => setPathname(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return { currentUrl: pathname, isMobile, product };
};

/**
 * Filters CMS items by matcherConfig.
 *
 * Runs synchronously on SSR/first paint (date + product/cluster/category when
 * `product` is provided). Pathname starts empty to keep hydration aligned with
 * the server; URL matchers refresh after mount via popstate-aware effect.
 */
export const useMatching = <T extends Matchable>(array: Array<T> | undefined, product?: Product): Array<T> => {
	const context = useMatcherContext(product);

	return filterMatching(array, context);
};
