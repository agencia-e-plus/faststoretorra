import { useSearchResultContext } from './SearchResultContext';
import { ProductCard } from '../../common/product-card';
import { ProductCardSeal } from '../../common/product-card/seal';
import { ProductCardTimer } from '../../common/product-card/timer';
import { DesktopFacets } from './facets';
import { GallerySwitcher, useGalleryColsLayout } from './GallerySwitcher';
import { SortSelectorDesktop } from './sort';
import { InfiniteScrollMessage } from './infinite-scroll/message';
import { InfiniteScrollNextButton } from './infinite-scroll/next';
import { GalleryLayoutProvider, useGalleryLayout } from './GalleryLayoutContext';
import { FloatingControls } from './FloatingControls';
import { useDevice } from '../../../hooks/useDevice';
// import { InfiniteScrollPrevButton } from './infinite-scroll/prev';

export interface ProductGalleryProps {
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	floatingControls?: boolean;
}

const ProductGalleryContent = ({ seals, timers, floatingControls = true }: ProductGalleryProps) => {
	const { isLoading, products, totalCount } = useSearchResultContext();
	const { colsLayout, colsQuantity, setGalleryColsQuantity } = useGalleryColsLayout();
	const { mobileColsLayout, mosaicoMobile } = useGalleryLayout();
	const { isMobile, isLoading: isDeviceLoading } = useDevice();

	const isMobileViewport = !isDeviceLoading && isMobile;
	const galleryMosaicoMobile = isMobileViewport && mosaicoMobile;
	const galleryMobileCols = isMobileViewport ? mobileColsLayout : 'cols-2';

	return (
		<div className="container-center flex w-full flex-row gap-8 max-lg:px-2" id="search-result-products">
			<DesktopFacets />
			<div data-show-skeleton={isLoading ? '' : undefined} className="flex grow flex-col">
				<div className="mb-[19px] flex flex-col items-center gap-x-8 gap-y-2 lg:flex-row">
					<div className="flex w-full justify-between px-2 lg:px-0">
						<span className="text-neutral-0 font-lato text-sm">
							<strong>{totalCount}</strong> produtos encontrados
						</span>
						<GallerySwitcher colsQuantity={colsQuantity} onChange={setGalleryColsQuantity} />
					</div>
					<SortSelectorDesktop />
				</div>

				<div className="border-neutral-3 mb-6 w-full border-b" />

				<div className="flex flex-col items-center gap-6">
					<div
						className="group/gallery search-result-gallery desktop:gap-3 desktop:gap-y-5 desktop:data-[cols-layout=cols-3]:grid-cols-3 desktop:data-[cols-layout=cols-4]:grid-cols-4 relative grid grid-cols-2 items-center gap-2 gap-y-6 data-[mobile-cols=cols-1]:grid-cols-1"
						data-cols-layout={colsLayout}
						data-mobile-cols={galleryMobileCols}
						data-mosaico-mobile={galleryMosaicoMobile ? 'true' : 'false'}
					>
						{products.map((product, index) => (
							<div
								key={product.id}
								className="desktop:col-auto flex h-full group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
							>
								<ProductCard
									product={product}
									seals={seals}
									timers={timers}
									preload={index === 0}
									renderSimilars={true}
								/>
							</div>
						))}
					</div>

					<InfiniteScrollMessage />

					<InfiniteScrollNextButton />
				</div>
			</div>

			{floatingControls ? <FloatingControls /> : null}
		</div>
	);
};

export const ProductGallery = (props: ProductGalleryProps) => {
	return (
		<GalleryLayoutProvider>
			<ProductGalleryContent {...props} />
		</GalleryLayoutProvider>
	);
};
