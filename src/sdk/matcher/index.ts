import { Product } from '../vtex/product';
import { CategoryMatcherProps, categoryMatcher } from './category';
import { ClusterMatcherProps, clusterMatcher } from './cluster';
import { DateMatcherProps, dateMatcher } from './date';
import { ProductMatcherProps, productMatcher } from './product';
import { UrlMatcherProps, urlMatcher } from './url';

export interface MatcherContext {
	currentUrl: string;
	isMobile: boolean;
	product?: Product;
}

export type Matcher<P> = (props: P, context: MatcherContext) => boolean;

export interface Matchable {
	matcherConfig?: MatcherConfig;
}

export type MatcherProps =
	| DateMatcherProps
	| UrlMatcherProps
	| ProductMatcherProps
	| ClusterMatcherProps
	| CategoryMatcherProps;

export interface MatcherConfig {
	matchers: Array<MatcherProps>;
}

/**
 * Pure filter — safe to call during SSR (date/product) and on the client.
 * Skips null/undefined entries (Deco multivariate flags with a never-matcher
 * resolve to null and would otherwise crash destructuring).
 */
export function filterMatching<T extends Matchable>(
	array: Array<T | null | undefined> | undefined,
	context: MatcherContext,
): Array<T> {
	const list = array ?? [];
	return list.filter((item): item is T => {
		if (item == null) return false;
		if (!item.matcherConfig?.matchers) return true;
		return item.matcherConfig.matchers.every((matcher) => matches(matcher, context));
	});
}

function matches(matcher: MatcherProps | null | undefined, context: MatcherContext): boolean {
	if (matcher == null) return false;
	if (matcher.matcherType === 'date') return dateMatcher(matcher, context);
	if (matcher.matcherType === 'url') return urlMatcher(matcher, context);
	if (matcher.matcherType === 'product') return productMatcher(matcher, context);
	if (matcher.matcherType === 'cluster') return clusterMatcher(matcher, context);
	if (matcher.matcherType === 'category') return categoryMatcher(matcher, context);
	return true;
}
