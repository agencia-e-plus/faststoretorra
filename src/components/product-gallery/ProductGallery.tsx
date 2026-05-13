import { useProducts } from '../../hooks/useProducts';
import { ProductCard } from '../common/product-card';

export interface ProductGalleryProps {}

export const ProductGallery = (props: ProductGalleryProps) => {
	const { products } = useProducts({ type: 'advanced', term: 'camisa vermelha' });

	return (
		<div>
			{products.map((product) => (
				<ProductCard key={product.id} product={product} />
			))}
		</div>
	);
};
