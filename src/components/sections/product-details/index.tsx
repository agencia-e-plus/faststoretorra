import { ProductDetails as ProductDetailsComponent, ProductDetailsProps } from './ProductDetails';
import { ProductDetailsProvider } from './ProductDetailsContext';

export const ProductDetails = (props: ProductDetailsProps) => {
	return (
		<ProductDetailsProvider>
			<ProductDetailsComponent {...props} />
		</ProductDetailsProvider>
	);
};

export { ProductDetailsSchema } from './ProductDetails';
