import { Product } from '../vtex/product';
import { CategoryMatcherProps, CategorySchema } from './category';
import { ClusterMatcherProps, ClusterSchema } from './cluster';
import { DateMatcherProps, DateSchema } from './date';
import { ProductMatcherProps, ProductSchema } from './product';
import { UrlMatcherProps, UrlSchema } from './url';

export interface MatcherContext {
	currentUrl: string;
	isMobile: boolean;
	product?: Product;
}

export type Matcher<P> = (props: P, context: MatcherContext) => boolean;

export interface Matchable {
	matcherConfig?: MatcherConfig;
}

export interface MatcherConfig {
	matchers: Array<
		DateMatcherProps | UrlMatcherProps | ProductMatcherProps | ClusterMatcherProps | CategoryMatcherProps
	>;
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
