import { useEffect, useState } from 'react';

import { Matchable, MatcherContext } from '../sdk/matcher';
import { useDevice } from './useDevice';
import { dateMatcher } from '../sdk/matcher/date';
import { urlMatcher } from '../sdk/matcher/url';
import { productMatcher } from '../sdk/matcher/product';
import { Product } from '../sdk/vtex/product';
import { clusterMatcher } from '../sdk/matcher/cluster';
import { categoryMatcher } from '../sdk/matcher/category';

export const useMatching = <T extends Matchable>(array: Array<T> | undefined, product?: Product): Array<T> => {
	const [matching, setMatching] = useState<Array<T>>([]);
	const { isMobile } = useDevice();

	useEffect(() => {
		const compute = () => {
			const { pathname } = new URL(window.location.href);
			const context: MatcherContext = {
				currentUrl: pathname,
				isMobile,
				product,
			};

			const list = array ?? [];
			const matching = list.filter(({ matcherConfig }) => {
				if (!matcherConfig?.matchers) return true;
				return matcherConfig.matchers.every((matcher) => {
					if (matcher.matcherType === 'date') {
						return dateMatcher(matcher, context);
					}
					if (matcher.matcherType === 'url') {
						return urlMatcher(matcher, context);
					}
					if (matcher.matcherType === 'product') {
						return productMatcher(matcher, context);
					}
					if (matcher.matcherType === 'cluster') {
						return clusterMatcher(matcher, context);
					}
					if (matcher.matcherType === 'category') {
						return categoryMatcher(matcher, context);
					}

					return true;
				});
			});
			setMatching(matching);
		};

		compute();
		window.addEventListener('popstate', compute);
		return () => window.removeEventListener('popstate', compute);
	}, [array, isMobile, product]);

	return matching;
};
