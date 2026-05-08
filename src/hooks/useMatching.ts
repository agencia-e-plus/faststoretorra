import { useEffect, useState } from 'react';
import { Matchable, MatcherContext } from '../sdk/matcher';
import { useDevice } from './useDevice';
import { dateMatcher } from '../sdk/matcher/date';
import { urlMatcher } from '../sdk/matcher/url';

export const useMatching = <T extends Matchable>(array: Array<T>): Array<T> => {
	const [matching, setMatching] = useState<Array<T>>([]);
	const { isMobile } = useDevice();

	useEffect(() => {
		const { pathname } = new URL(window.location.href);
		const context: MatcherContext = {
			currentUrl: pathname,
			isMobile,
			// product: product ?? undefined,
		};

		const matching = array.filter(({ matcherConfig }) => {
			if (!matcherConfig?.matchers) return true;
			return matcherConfig.matchers.some((matcher) => {
				if (matcher.matcherType === 'date') {
					return dateMatcher(matcher, context);
				}
				if (matcher.matcherType === 'url') {
					return urlMatcher(matcher, context);
				}

				return true;
			});
		});
		setMatching(matching);
	}, [array, isMobile]);

	return matching;
};
