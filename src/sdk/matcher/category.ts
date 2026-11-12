import { Matcher } from '.';

export interface CategoryMatcherProps {
	matcherType: 'category';
	/** Category id. Named `value` (not `id`) — CP reserves `id` on array items as a numeric structural field. */
	value: string;
}

export const categoryMatcher: Matcher<CategoryMatcherProps> = (matcher, context) => {
	const value = (matcher as CategoryMatcherProps & { id?: string }).value ?? (matcher as { id?: string }).id;
	return (
		context.product?.additionalProperty?.some(
			(ap) => ap.name === 'category' && String(ap.propertyID) === String(value),
		) ?? false
	);
};
