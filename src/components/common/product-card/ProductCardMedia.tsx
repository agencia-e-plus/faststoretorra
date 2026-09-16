import type { ImageProps } from 'next/image';
import { twMerge } from 'tailwind-merge';

import type { Product } from '../../../sdk/vtex/product';
import { createCatalogImageLoader } from '../../../utils/catalogImage';
import WishlistButton from '../../common/wishlist/WishlistButton';
import { Image } from '../../ui/Image';
import { ModalBuyTrigger } from './modal-buy';
import { ProductCardSizeOverlay } from './ProductCardSizeOverlay';
import { SealBadge, type ProductCardSeal } from './seal';
import type { ProductCardSelectItemList } from './selectItemList';

export interface ProductCardImageSource {
	url?: string | null;
	alternateName?: string | null;
}

export interface ProductCardMediaProps {
	product: Product;
	isAvailable: boolean;
	displayName: string;
	front: ProductCardImageSource;
	back?: ProductCardImageSource;
	imageWidth: number;
	imageHeight: number;
	imageLoading: ImageProps['loading'];
	imageFetchPriority?: ImageProps['fetchPriority'];
	restImgProps: Omit<Partial<ImageProps>, 'width' | 'height' | 'loading' | 'alt' | 'src' | 'fetchPriority'>;
	topLeftSeals: ProductCardSeal[];
	bottomLeftSeals: ProductCardSeal[];
	bottomRightSeals: ProductCardSeal[];
	showOffBadge: boolean;
	discountPct: number;
	onWishlistAdd?: () => void;
	renderModalBuy?: boolean;
	isMobile?: boolean;
	modalSimilarsRenderHorizontally?: boolean;
	selectItemList?: ProductCardSelectItemList;
	index?: number;
}

export const ProductCardMedia = (props: ProductCardMediaProps) => {
	const {
		product,
		isAvailable,
		displayName,
		front,
		back,
		imageWidth,
		imageHeight,
		imageLoading,
		imageFetchPriority = 'auto',
		restImgProps,
		topLeftSeals,
		bottomLeftSeals,
		bottomRightSeals,
		showOffBadge,
		discountPct,
		onWishlistAdd,
		renderModalBuy = false,
		isMobile = false,
		modalSimilarsRenderHorizontally = false,
		selectItemList,
		index,
	} = props;

	const { className: imgClassName, style: imgStyle, ...otherImgProps } = restImgProps;
	const aspectRatio = `${imageWidth} / ${imageHeight}`;
	const imageLoader = createCatalogImageLoader(imageWidth, imageHeight);
	const imageFillClassName = 'absolute inset-0 h-full w-full object-contain';
	const imageFillStyle = { height: '100%', width: '100%', objectFit: 'contain' as const };

	return (
		<div
			className={twMerge(
				'bg-neutral-3 relative w-full overflow-hidden group-data-[cols-layout=cols-1]/gallery:mr-5 group-data-[cols-layout=cols-1]/gallery:max-w-[147px]',
				modalSimilarsRenderHorizontally && 'mr-3 max-w-[119px]',
			)}
			style={{ aspectRatio }}
		>
			{bottomLeftSeals.length > 0 || showOffBadge ? (
				<div className="absolute bottom-[10px] left-[10px] z-10 flex flex-col gap-2">
					<div className="flex flex-col gap-1">
						{bottomLeftSeals.map((seal, i) => (
							<SealBadge key={`bl-${i}`} seal={seal} />
						))}
					</div>
					{showOffBadge ? (
						<div className="bg-secondary-700 w-fit px-2 py-0.5 text-xs font-bold text-white lg:text-base">
							{discountPct}% OFF
						</div>
					) : null}
				</div>
			) : null}

			{topLeftSeals.length > 0 ? (
				<div className="absolute top-[10px] left-[10px] z-10 flex max-w-[calc(100%-70px)] flex-col gap-1">
					{topLeftSeals.map((seal, i) => (
						<SealBadge key={`tl-${i}`} seal={seal} />
					))}
				</div>
			) : null}

			{bottomRightSeals.length > 0 ? (
				<div className="absolute right-[10px] bottom-[10px] z-10 flex max-w-[150px] flex-col gap-1">
					{bottomRightSeals.map((seal, i) => (
						<SealBadge key={`br-${i}`} seal={seal} />
					))}
				</div>
			) : null}

			<div
				className={twMerge(
					'absolute top-[10px] right-[15px] z-10 grid group-data-[cols-layout=cols-1]/gallery:hidden',
					modalSimilarsRenderHorizontally && 'hidden',
				)}
			>
				<WishlistButton
					productID={product.sku}
					productGroupID={product.isVariantOf.productGroupID}
					onProductAdded={onWishlistAdd}
				/>
				{renderModalBuy && isMobile ? (
					<ModalBuyTrigger product={product} selectItemList={selectItemList} index={index} />
				) : null}
			</div>

			<Image
				{...otherImgProps}
				loader={imageLoader}
				src={front.url ?? ''}
				alt={front.alternateName ?? displayName}
				width={imageWidth}
				height={imageHeight}
				loading={imageLoading}
				fetchPriority={imageFetchPriority}
				className={twMerge(imageFillClassName, imgClassName)}
				style={{ ...imgStyle, ...imageFillStyle }}
			/>
			{back?.url ? (
				<Image
					{...otherImgProps}
					loader={imageLoader}
					src={back.url}
					alt={back.alternateName ?? displayName}
					width={imageWidth}
					height={imageHeight}
					loading="lazy"
					fetchPriority="low"
					className={twMerge(
						imageFillClassName,
						'max-md:animate-blink opacity-0 transition-opacity md:group-hover/slide:opacity-100',
						imgClassName,
					)}
					style={{ ...imgStyle, ...imageFillStyle }}
				/>
			) : null}

			<ProductCardSizeOverlay
				product={product}
				isAvailable={isAvailable}
				selectItemList={selectItemList}
				index={index}
			/>
		</div>
	);
};
