import { Matcher } from '.';

export interface ClusterMatcherProps {
	matcherType: 'cluster';
	/** Cluster id. Named `value` (not `id`) — CP reserves `id` on array items as a numeric structural field. */
	value: string;
}

export const clusterMatcher: Matcher<ClusterMatcherProps> = (matcher, context) => {
	const value = (matcher as ClusterMatcherProps & { id?: string }).value ?? (matcher as { id?: string }).id;
	return (
		context.product?.additionalProperty.some(
			(ap) => ap.name === 'cluster' && String(ap.propertyID) === String(value),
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
		value: {
			title: 'ID do cluster',
			type: 'string',
		},
	},
};
