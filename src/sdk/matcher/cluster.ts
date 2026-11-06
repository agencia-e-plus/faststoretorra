import { Matcher } from '.';

export interface ClusterMatcherProps {
	matcherType: 'cluster';
	/** Cluster id. Named `value` (not `id`) — CP reserves `id` on array items as a numeric structural field. */
	value: string;
}

export const clusterMatcher: Matcher<ClusterMatcherProps> = (matcher, context) => {
	const value = (matcher as ClusterMatcherProps & { id?: string }).value ?? (matcher as { id?: string }).id;
	return (
		context.product?.additionalProperty?.some(
			(ap) => ap.name === 'cluster' && String(ap.propertyID) === String(value),
		) ?? false
	);
};
