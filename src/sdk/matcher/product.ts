import { Matcher } from '.';

export interface ProductMatcherProps {
	matcherType: 'product';
	id: string;
}

export const productMatcher: Matcher<ProductMatcherProps> = ({ id }, context) => {
	// TODO Compatibilizar com o que foi feito no graphql
	return String(id) === String(context.product?.isVariantOf.productGroupID ?? '');
};

export const ProductSchema: SchemaObject<ProductMatcherProps> = {
	type: 'object',
	title: 'Produto (grupo)',
	description: 'Exibe quando o produto for o grupo (productGroupID) informado.',
	properties: {
		matcherType: {
			type: 'string',
			enum: ['product'],
			default: 'product',
		},
		id: {
			title: 'ID do produto',
			type: 'string',
		},
	},
};
