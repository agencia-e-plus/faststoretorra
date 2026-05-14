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
		<div
			className="group/gallery search-result-gallery relative grid grid-cols-2 items-center gap-2 gap-y-6 data-[cols-layout=cols-1]:grid-cols-1 md:data-[cols-layout=cols-3]:grid-cols-3 md:data-[cols-layout=cols-4]:grid-cols-4 lg:gap-3 lg:gap-y-5"
			data-cols-layout="cols-3"
			data-mosaico-mobile={showMosaicoMobile && isMobile ? 'true' : undefined}
			// id={galleryId}
		>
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
