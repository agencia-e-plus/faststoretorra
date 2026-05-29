import { ProductDetails as ProductDetailsComponent, ProductDetailsProps } from './ProductDetails';

export const ProductDetails = (props: ProductDetailsProps) => {
	return <ProductDetailsComponent {...props} />;
};

export { ProductDetailsSchema } from './ProductDetails';
