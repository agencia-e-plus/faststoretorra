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

type MatcherType = NonNullable<MatcherProps['matcherType']>;

/**
 * Escopo de produto — na Deco (`useSeals` / `useTimers`) vivia num único array com `.some()`:
 * cluster A OU cluster B OU category C OU product D.
 */
const SCOPE_MATCHER_TYPES = new Set<MatcherType>(['cluster', 'category', 'product']);

function isScopeMatcher(matcher: MatcherProps): boolean {
	return SCOPE_MATCHER_TYPES.has(matcher.matcherType);
}

/**
 * Avalia `matcherConfig` com paridade Deco:
 * - **AND entre eixos** período / URL / escopo de produto
 * - **OR dentro de cada eixo** (ex.: cluster 5907 OU 5908; ou dois regex de URL)
 *
 * Na Deco, data e URL eram campos separados (AND) e `matchers` de
 * cluster/category/product usavam `.some()` (OR). O FastStore unificou tudo em
 * `matcherConfig.matchers`, mas o `.every()` puro quebrava selos com vários
 * clusters no mesmo item — só um “refletia” no site.
 */
export function matchesMatcherConfig(
	matcherConfig: MatcherConfig | undefined,
	context: MatcherContext,
): boolean {
	const matchers = (matcherConfig?.matchers ?? []).filter(
		(matcher): matcher is MatcherProps => matcher != null && Boolean(matcher.matcherType),
	);
	if (!matchers.length) return true;

	const dates = matchers.filter((m): m is DateMatcherProps => m.matcherType === 'date');
	const urls = matchers.filter((m): m is UrlMatcherProps => m.matcherType === 'url');
	const scopes = matchers.filter(isScopeMatcher);

	if (dates.length > 0 && !dates.some((matcher) => dateMatcher(matcher, context))) {
		return false;
	}
	if (urls.length > 0 && !urls.some((matcher) => urlMatcher(matcher, context))) {
		return false;
	}
	if (scopes.length > 0 && !scopes.some((matcher) => matches(matcher, context))) {
		return false;
	}

	return true;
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
		return matchesMatcherConfig(item.matcherConfig, context);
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
