import type { ImageProps } from 'next/image';
import { twMerge } from 'tailwind-merge';

import type { Product } from '../../../sdk/vtex/product';
import WishlistButton from '../../common/wishlist/WishlistButton';
import { Image } from '../../ui/Image';
import { ModalBuyTrigger } from './modal-buy';
import { ProductCardSizeOverlay } from './ProductCardSizeOverlay';
import { SealBadge, type ProductCardSeal } from './seal';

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
	restImgProps: Omit<Partial<ImageProps>, 'width' | 'height' | 'loading' | 'alt' | 'src'>;
	topLeftSeals: ProductCardSeal[];
	bottomLeftSeals: ProductCardSeal[];
	bottomRightSeals: ProductCardSeal[];
	showOffBadge: boolean;
	discountPct: number;
	onWishlistAdd?: () => void;
	renderModalBuy?: boolean;
	isMobile?: boolean;
	modalSimilarsRenderHorizontally?: boolean;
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
	} = props;

	/** Quando "Ver mais cores" está ativo, sobe os selos acima da barra (altura da barra + folga). */
	const bottomSealsOffset =
		'bottom-[10px] group-has-[[data-similars-trigger]]/slide:bottom-[50px] lg:group-has-[[data-similars-trigger]]/slide:bottom-[54px]';

	return (
		<div
			className={twMerge(
				'relative w-full overflow-hidden group-data-[cols-layout=cols-1]/gallery:mr-5 group-data-[cols-layout=cols-1]/gallery:max-w-[147px]',
				modalSimilarsRenderHorizontally && 'mr-3 max-w-[119px]',
			)}
		>
			{bottomLeftSeals.length > 0 || showOffBadge ? (
				<div className={twMerge('absolute left-[10px] z-10 flex flex-col gap-2', bottomSealsOffset)}>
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
				<div
					className={twMerge(
						'absolute right-[10px] z-10 flex max-w-[150px] flex-col gap-1',
						bottomSealsOffset,
					)}
				>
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
				{renderModalBuy && isMobile ? <ModalBuyTrigger product={product} /> : null}
			</div>

			<Image
				src={front.url ?? ''}
				alt={front.alternateName ?? displayName}
				width={imageWidth}
				height={imageHeight}
				loading={imageLoading}
				className="w-full"
				{...restImgProps}
			/>
			{back?.url ? (
				<Image
					src={back.url}
					alt={back.alternateName ?? displayName}
					width={imageWidth}
					height={imageHeight}
					className="max-md:animate-blink absolute inset-0 w-full opacity-0 transition-opacity md:group-hover/slide:opacity-100"
					{...restImgProps}
				/>
			) : null}

			<ProductCardSizeOverlay product={product} isAvailable={isAvailable} />
		</div>
	);
};
