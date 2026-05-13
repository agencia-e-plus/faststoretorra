import { Matcher } from '.';

export interface CategoryMatcherProps {
	matcherType: 'category';
	id: string;
}

export const categoryMatcher: Matcher<CategoryMatcherProps> = ({ id }, context) => {
	return (
		// TODO Compatibilizar com o que foi feito no graphql
		context.product?.additionalProperty.some(
			(ap) => ap.name === 'category' && String(ap.propertyID) === String(id),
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
		id: {
			title: 'ID da categoria',
			type: 'string',
		},
	},
};
