import { ProductDetails as ProductDetailsComponent, ProductDetailsProps } from './ProductDetails';
import { PRODUCT_DETAILS_MOCK } from './product-details.mock';

export const ProductDetails = (props: ProductDetailsProps) => {
	return <ProductDetailsComponent {...PRODUCT_DETAILS_MOCK} />;
};

export { ProductDetailsSchema } from './ProductDetails';
