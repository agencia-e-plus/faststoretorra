import { Matcher } from '.';

export interface ClusterMatcherProps {
	matcherType: 'cluster';
	id: string;
}

export const clusterMatcher: Matcher<ClusterMatcherProps> = ({ id }, context) => {
	return context.product?.isVariantOf.productGroupID.toString() === id;
};

export const UrlSchema: SchemaObject<ClusterMatcherProps> = {
	type: 'object',
	title: 'Padrão de URL (regex)',
	description: 'Defina o padrão (regex) de URL onde o elemento deve ser exibido',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['url'],
			default: 'url',
		},
		id: {
			title: 'ID da coleção',
			type: 'string',
		},
	},
};
