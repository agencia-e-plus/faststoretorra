'use client';

import { ProductShelf as ProductShelfComponent } from './ProductShelf';
import type { ProductShelfProps } from './ProductShelf';

export const ProductShelf = (props: ProductShelfProps) => {
	return <ProductShelfComponent {...props} />;
};
