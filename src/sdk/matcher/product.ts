import { Matcher } from '.';

export interface ProductMatcherProps {
	matcherType: 'product';
	/** Product group id. Named `value` (not `id`) — CP reserves `id` on array items as a numeric structural field. */
	value: string;
}

export const productMatcher: Matcher<ProductMatcherProps> = (matcher, context) => {
	const value = (matcher as ProductMatcherProps & { id?: string }).value ?? (matcher as { id?: string }).id;
	return String(value) === String(context.product?.isVariantOf.productGroupID ?? '');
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
		value: {
			title: 'ID do produto',
			type: 'string',
		},
	},
};
