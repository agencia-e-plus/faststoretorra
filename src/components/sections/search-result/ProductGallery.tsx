import { useSearchResultContext } from '../../../hooks/useSearchResultContext';
import { ProductCard } from '../../common/product-card';
import { ProductCardSeal } from '../../common/product-card/seal';
import { ProductCardTimer } from '../../common/product-card/timer';
import { DesktopFacets } from './facets';

import { SortSelectorDesktop } from './sort';
import { InfiniteScrollMessage } from './infinite-scroll/message';
import { InfiniteScrollNextButton } from './infinite-scroll/next';
// import { InfiniteScrollPrevButton } from './infinite-scroll/prev';

export interface ProductGalleryProps {
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
}

export const ProductGallery = ({ seals, timers }: ProductGalleryProps) => {
	const { isLoading, products, totalCount } = useSearchResultContext();

	return (
		<div className="container-center flex w-full flex-row gap-8 max-lg:px-2" id="search-result-products">
			{/* Desktop only */}
			<DesktopFacets />
			<div data-show-skeleton={isLoading ? '' : undefined} className="flex grow flex-col">
				<div className="mb-[19px] flex flex-col items-center gap-x-8 gap-y-2 lg:flex-row">
					<div className="flex w-full items-center justify-between gap-3 px-2 lg:px-0">
						<span className="text-neutral-0 font-lato text-sm">
							<strong>{totalCount}</strong> produtos encontrados
						</span>
						<SortSelectorDesktop />
					</div>
				</div>

				<div className="border-neutral-3 mb-6 w-full border-b" />

				<div className="flex flex-col items-center gap-6">
					{/* <InfiniteScrollPrevButton /> */}

					<div className="group/gallery search-result-gallery desktop:gap-3 desktop:gap-y-5 desktop:grid-cols-3 relative grid grid-cols-2 items-center gap-2 gap-y-6">
						{products.map((product, index) => (
							<div
								key={product.id}
								className="flex h-full group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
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
		</div>
	);
};
