import { Matcher } from '.';

export interface ClusterMatcherProps {
	matcherType: 'cluster';
	id: string;
}

export const clusterMatcher: Matcher<ClusterMatcherProps> = ({ id }, context) => {
	// TODO Compatibilizar com o que foi feito no graphql
	return (
		context.product?.additionalProperty.some(
			(ap) => ap.name === 'cluster' && String(ap.propertyID) === String(id),
		) ?? false
	);
};

export const ClusterSchema: SchemaObject<ClusterMatcherProps> = {
	type: 'object',
	title: 'Cluster',
	description: 'Defina o cluster onde o elemento deve ser exibido',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['cluster'],
			default: 'cluster',
		},
		id: {
			title: 'ID do cluster',
			type: 'string',
		},
	},
};
