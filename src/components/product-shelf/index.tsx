import { ProductShelf as ProductShelfComponent, ProductShelfProps } from './ProductShelf';

export const ProductShelf = (props: ProductShelfProps) => {
	return <ProductShelfComponent {...props} />;
};

export { ProductShelfSchema } from './ProductShelf';
