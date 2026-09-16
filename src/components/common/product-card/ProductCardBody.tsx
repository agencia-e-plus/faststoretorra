import type { Product } from '../../../sdk/vtex/product';
import { formatPrice } from '../../../sdk/format';
import { twMerge } from 'tailwind-merge';
import WishlistButton from '../wishlist/WishlistButton';
import { Icon } from '../../ui/Icon';
import { ModalBuyTrigger } from './modal-buy';
import type { ProductCardSelectItemList } from './selectItemList';

export interface ProductCardInstallmentLine {
	billingDuration: number;
	billingIncrement: number;
}

export interface ProductCardBodyProps {
	product: Product;
	displayName: string;
	available: boolean;
	hasDiscount: boolean;
	listPrice: number;
	price: number;
	installment: ProductCardInstallmentLine | null;
	renderModalBuy?: boolean;
	isMobile?: boolean;
	onWishlistAdd?: () => void;
	modalSimilarsRenderHorizontally?: boolean;
	selectItemList?: ProductCardSelectItemList;
	index?: number;
}

export const ProductCardBody = (props: ProductCardBodyProps) => {
	const {
		product,
		displayName,
		available,
		hasDiscount,
		listPrice,
		price,
		installment,
		renderModalBuy = false,
		isMobile = false,
		onWishlistAdd,
		modalSimilarsRenderHorizontally = false,
		selectItemList,
		index,
	} = props;

	return (
		<div className="relative flex flex-1 flex-col md:gap-0">
			<h3
				className={twMerge(
					'text-neutral-0 font-lato mt-4 line-clamp-3 h-[50px] text-left leading-none font-bold text-ellipsis',
					modalSimilarsRenderHorizontally && 'mt-0!',
				)}
			>
				{displayName}
			</h3>

			{available ? (
				<>
					<div className="flex flex-col gap-1">
						<div className="flex flex-row items-center gap-x-2">
							{hasDiscount ? (
								<div className="text-light text-neutral-2 text-sm line-through">
									{formatPrice(listPrice)}
								</div>
							) : null}
							<div className="text-primary-700 font-lato text-lg font-bold">{formatPrice(price)}</div>
						</div>
					</div>

					{installment ? (
						<div className="text-neutral-1 flex items-center gap-2 text-sm">
							<Icon id="Card" width={21} height={15} />
							<div>
								<span className="font-semibold">Parcele</span>{' '}
								<strong>{installment.billingDuration}x</strong> de{' '}
								<strong>{formatPrice(installment.billingIncrement)}</strong>
							</div>
						</div>
					) : null}

					<div className="hidden grid-cols-[auto_auto] items-center justify-start gap-x-3 group-data-[cols-layout=cols-1]/gallery:grid group-data-[similars=true]/similars:hidden">
						{renderModalBuy && isMobile ? (
							<ModalBuyTrigger product={product} selectItemList={selectItemList} index={index} />
						) : null}
						<WishlistButton
							productID={product.sku}
							productGroupID={product.isVariantOf.productGroupID}
							onProductAdded={onWishlistAdd}
						/>
					</div>
				</>
			) : (
				<div className="text-neutral-1 font-lato flex flex-col gap-2">
					<span className="text-lg font-extrabold">Produto Indisponível</span>
					<span className="text-sm font-bold underline">Ver produto</span>
				</div>
			)}
		</div>
	);
};
