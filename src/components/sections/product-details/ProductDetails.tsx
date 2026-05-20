import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { useProductDetailsContext } from './ProductDetailsContext';
import { PRODUCT_DETAILS_MOCK } from './product-details.mock';

export interface ProductDetailsProps {
	sectionProps: SectionProps;
	// index: number;
}

export const ProductDetails = (props: ProductDetailsProps) => {
	const { sectionProps } = props;
	const { product } = useProductDetailsContext();
	console.log('[DEBUG] product', product);

	return (
		<Section {...sectionProps}>
			<div>{product?.name}</div>
		</Section>
	);
};

export const ProductDetailsSchema: SchemaObject<ProductDetailsProps> = {
	type: 'object',
	title: 'Product Details - Lojas Torra',
	default: PRODUCT_DETAILS_MOCK,
	properties: {
		sectionProps: SectionSchema,
	},
};
