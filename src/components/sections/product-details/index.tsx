import { ProductDetails as ProductDetailsComponent, ProductDetailsProps } from './ProductDetails';
import { ProductDetailsProvider } from './ProductDetailsContext';
import { PRODUCT_DETAILS_MOCK } from './product-details.mock';
export const ProductDetails = (props: ProductDetailsProps) => {
	return (
		<ProductDetailsProvider>
			<ProductDetailsComponent {...PRODUCT_DETAILS_MOCK} />
		</ProductDetailsProvider>
	);
};

export { ProductDetailsSchema } from './ProductDetails';
