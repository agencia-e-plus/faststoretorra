import { useSearchResultContext } from './SearchResultContext';
import { ProductCard } from '../../common/product-card';
import { DesktopFacets } from './facets';
import { GallerySwitcher, useGalleryColsLayout } from './GallerySwitcher';
import { SortSelectorDesktop } from './sort';
import { InfiniteScrollMessage } from './infinite-scroll/message';
import { InfiniteScrollNextButton } from './infinite-scroll/next';
import { GalleryLayoutProvider, useGalleryLayout } from './GalleryLayoutContext';
import { FloatingControls } from './FloatingControls';
import { useDevice } from '../../../hooks/useDevice';
import type { FilterSetup } from './filterSetup';
import { getAlgoliaHitInsight } from '../../../sdk/algolia';
// import { InfiniteScrollPrevButton } from './infinite-scroll/prev';

export interface ProductGalleryProps {
	filterSetup?: FilterSetup[];
	floatingControls?: boolean;
	renderModalBuy?: boolean;
	renderSimilars?: boolean;
}

const ProductGalleryContent = ({
	filterSetup,
	floatingControls = true,
	renderModalBuy = false,
	renderSimilars = true,
}: ProductGalleryProps) => {
	const { isLoading, products, totalCount, enableInfiniteScroll, algoliaInsights, searchEngine } =
		useSearchResultContext();
	const { colsLayout, colsQuantity, setGalleryColsQuantity } = useGalleryColsLayout();
	const { mobileColsLayout, mosaicoMobile } = useGalleryLayout();
	const { isMobile, isLoading: isDeviceLoading } = useDevice();

	const isMobileViewport = !isDeviceLoading && isMobile;
	const galleryMosaicoMobile = isMobileViewport && mosaicoMobile;
	const galleryMobileCols = isMobileViewport ? mobileColsLayout : 'cols-2';
	const isMobileListLayout = isMobileViewport && mobileColsLayout === 'cols-1';
	const galleryColsLayout = isMobileListLayout ? 'cols-1' : colsLayout;

	return (
		<div
			className="container-center flex w-full flex-row gap-8 max-lg:px-2"
			id="search-result-products"
			{...(algoliaInsights?.indexName ? { 'data-insights-index': algoliaInsights.indexName } : {})}
		>
			<DesktopFacets filterSetup={filterSetup} />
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
						className="group/gallery search-result-gallery desktop:gap-3 desktop:gap-y-5 desktop:data-[cols-layout=cols-3]:grid-cols-3 desktop:data-[cols-layout=cols-4]:grid-cols-4 relative grid grid-cols-2 items-center gap-2 gap-y-6 data-[cols-layout=cols-1]:grid-cols-1 data-[mobile-cols=cols-1]:grid-cols-1"
						data-cols-layout={galleryColsLayout}
						data-mobile-cols={galleryMobileCols}
						data-mosaico-mobile={galleryMosaicoMobile ? 'true' : 'false'}
						data-search-engine={searchEngine}
					>
						{products.map((product, index) => (
							<div
								key={product.id}
								className="desktop:col-auto flex h-full group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
							>
								<ProductCard
									product={product}
									preload={index === 0}
									renderSimilars={renderSimilars}
									renderModalBuy={renderModalBuy}
									algoliaHit={getAlgoliaHitInsight(algoliaInsights, index)}
								/>
							</div>
						))}
					</div>

					{enableInfiniteScroll ? (
						<>
							<InfiniteScrollMessage />
							<InfiniteScrollNextButton />
						</>
					) : null}
				</div>
			</div>

			{floatingControls ? <FloatingControls filterSetup={filterSetup} /> : null}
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
