import { Matcher } from '.';

export interface CategoryMatcherProps {
	matcherType: 'category';
	/** Category id. Named `value` (not `id`) — CP reserves `id` on array items as a numeric structural field. */
	value: string;
}

export const categoryMatcher: Matcher<CategoryMatcherProps> = (matcher, context) => {
	const value = (matcher as CategoryMatcherProps & { id?: string }).value ?? (matcher as { id?: string }).id;
	return (
		context.product?.additionalProperty.some(
			(ap) => ap.name === 'category' && String(ap.propertyID) === String(value),
		) ?? false
	);
};

export const CategorySchema: SchemaObject<CategoryMatcherProps> = {
	type: 'object',
	title: 'Categoria',
	description: 'Defina a categoria onde o elemento deve ser exibido',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['category'],
			default: 'category',
		},
		value: {
			title: 'ID da categoria',
			type: 'string',
		},
	},
};
