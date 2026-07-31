import { Product } from '../vtex/product';
import { CategoryMatcherProps, categoryMatcher, CategorySchema } from './category';
import { ClusterMatcherProps, clusterMatcher, ClusterSchema } from './cluster';
import { DateMatcherProps, dateMatcher, DateSchema } from './date';
import { ProductMatcherProps, productMatcher, ProductSchema } from './product';
import { UrlMatcherProps, urlMatcher, UrlSchema } from './url';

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

/** Pure filter — safe to call during SSR (date/product) and on the client. */
export function filterMatching<T extends Matchable>(array: Array<T> | undefined, context: MatcherContext): Array<T> {
	const list = array ?? [];
	return list.filter(({ matcherConfig }) => {
		if (!matcherConfig?.matchers) return true;
		return matcherConfig.matchers.every((matcher) => matches(matcher, context));
	});
}

function matches(matcher: MatcherProps, context: MatcherContext): boolean {
	if (matcher.matcherType === 'date') return dateMatcher(matcher, context);
	if (matcher.matcherType === 'url') return urlMatcher(matcher, context);
	if (matcher.matcherType === 'product') return productMatcher(matcher, context);
	if (matcher.matcherType === 'cluster') return clusterMatcher(matcher, context);
	if (matcher.matcherType === 'category') return categoryMatcher(matcher, context);
	return true;
}

export const MatcherConfigSchema: SchemaObject<MatcherConfig> = {
	type: 'object',
	title: 'Configuração de exibição (matcher)',
	description: 'Defina as condições de visibilidade do elemento',
	properties: {
		matchers: {
			type: 'array',
			description: 'Se um dos matchers for verdadeiro, o elemento ficará visível.',
			items: {
				anyOf: [DateSchema, UrlSchema, ProductSchema, ClusterSchema, CategorySchema],
			},
		},
	},
};
