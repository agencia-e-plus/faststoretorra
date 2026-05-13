import { ProductGallery as ProductGalleryComponent } from './ProductGallery';
import { useSearch } from '@faststore/sdk';
import { useProducts } from '../../hooks/useProducts';

export const ProductGallery = (props: any) => {
	const { state } = useSearch();
	const { products } = useProducts({ type: 'advanced', term: 'camisa vermelha' });
	return <ProductGalleryComponent {...props} />;
};
