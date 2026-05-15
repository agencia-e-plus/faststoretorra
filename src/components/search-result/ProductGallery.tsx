import { useSearchResultContext } from '../../hooks/useSearchResultContext';
import { Product } from '../../sdk/vtex/product';
import { ProductCard } from '../common/product-card';
import { ProductCardSeal } from '../common/product-card/seal';
import { ProductCardTimer } from '../common/product-card/timer';

export interface ProductGalleryProps {
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	showMosaicoMobile: boolean;
	isMobile: boolean;
	// galleryId: string;
}

export const ProductGallery = ({ seals, timers, showMosaicoMobile, isMobile }: ProductGalleryProps) => {
	const { isLoading, products } = useSearchResultContext();

	return (
		<div className="group/gallery search-result-gallery desktop:gap-3 desktop:gap-y-5 desktop:grid-cols-3 relative grid grid-cols-2 items-center gap-2 gap-y-6">
			{products.map((product, index) => (
				<div
					key={product.id}
					className="flex h-full group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
				>
					<ProductCard product={product} seals={seals} timers={timers} preload={index === 0} />
				</div>
			))}
		</div>
	);
};
