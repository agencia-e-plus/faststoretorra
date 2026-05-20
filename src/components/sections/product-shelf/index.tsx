import { ProductShelf as ProductShelfComponent } from './ProductShelf';
import type { ProductShelfProps } from './ProductShelf';

export const ProductShelf = (props: ProductShelfProps) => {
	return <ProductShelfComponent {...props} />;
};

export { ProductShelfSchema } from './ProductShelf';
