import { useId, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { SIZE_ORDER } from '../../../constants';
import { formatPrice } from '../../../sdk/format';
import { Product, getProductPricing, getProductSizes } from '../../../sdk/vtex/product';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import { Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

export type BuyTogetherSlotState = {
	productOptions: Product[];
	activeProduct: Product;
	selectedSkuId: string | null;
	productOptionIndex: number;
};

type BuyTogetherItemProps = {
	slot: BuyTogetherSlotState;
	slotIndex: number;
	onSelectSku: (slotIndex: number, product: Product, skuId: string) => void;
	onCycleProduct: (slotIndex: number) => void;
};

export const BuyTogetherItem = ({ slot, slotIndex, onSelectSku, onCycleProduct }: BuyTogetherItemProps) => {
	const sliderRootId = useId().replace(/:/g, '');
	const [isCycling, setIsCycling] = useState(false);
	const { productOptions, activeProduct } = slot;
	const products = productOptions.length > 0 ? productOptions : [activeProduct];

	const handleCycleClick = () => {
		setIsCycling(true);
		onCycleProduct(slotIndex);
		setTimeout(() => setIsCycling(false), 475);
	};

	return (
		<li id={sliderRootId} className="relative w-72 list-none">
			{products.length > 1 && (
				<button
					type="button"
					data-slide="next"
					aria-label="Próximo item"
					className="bg-opacity-70 absolute top-2 right-2 z-10 grid place-content-center rounded-full bg-white px-1.5 py-2"
					onClick={handleCycleClick}
				>
					<Icon
						id="CheckoutRefresh"
						width={24}
						height={19}
						className={twMerge(isCycling && 'animate-spin')}
					/>
				</button>
			)}

			<Slider className="flex w-full snap-x snap-mandatory overflow-x-auto">
				{products.map((product, itemIndex) => {
					const { listPrice, price } = getProductPricing(product);
					const hasDiscount = !!price && price > 0 && !!listPrice && listPrice > price;
					const sizes = [...getProductSizes(product)].sort((a, b) => {
						const indexA = SIZE_ORDER.indexOf(a.size);
						const indexB = SIZE_ORDER.indexOf(b.size);
						return indexA - indexB;
					});

					const productGroupId = product.isVariantOf?.productGroupID ?? product.id;
					const activeProductGroupId =
						slot.activeProduct.isVariantOf?.productGroupID ?? slot.activeProduct.id;
					const isActiveProduct = activeProductGroupId === productGroupId;
					const imageUrl = product.image?.[0]?.url ?? '';
					const displayName = product.isVariantOf?.name ?? product.name;

					return (
						<SliderItem
							key={`${productGroupId}-${itemIndex}`}
							index={itemIndex}
							className="w-full shrink-0 snap-start"
						>
							<div>
								<div className="group/image group/input-checked relative">
									<Image src={imageUrl} alt={displayName} width={300} height={375} />

									<div className="bg-neutral-4/95 pointer-events-auto absolute bottom-0 left-0 flex w-full flex-col items-center justify-center gap-2 py-7 opacity-0 duration-200 group-hover/image:opacity-100 group-has-[.buy-together-buy-button:hover]/hover-buy-button:opacity-100 max-lg:opacity-100">
										<ul className="flex flex-wrap items-center justify-center gap-x-1">
											{sizes.map(({ size, skuId, inStock }) => {
												const isSelected = isActiveProduct && slot.selectedSkuId === skuId;

												return (
													<li key={skuId}>
														<Button
															type="button"
															disabled={!inStock}
															onClick={() => onSelectSku(slotIndex, product, skuId)}
															className={twMerge(
																'text-neutral-1 border-neutral-3 hover:border-neutral-2 grid h-9 w-9 place-content-center border text-sm transition-all select-none',
																inStock
																	? 'border-neutral-1 hover:bg-primary-700 group-has-[.buy-together-buy-button:hover]/hover-buy-button:group-[&:not(:has([data-selected=true]))]/input-checked:border-primary-700 cursor-pointer hover:text-white'
																	: 'text-neutral-3 border-neutral-3 after:bg-neutral-3 relative cursor-not-allowed after:absolute after:top-0 after:right-0 after:h-px after:w-full after:origin-right after:-rotate-45',
																isSelected &&
																	'bg-primary-700 border-primary-700 text-white',
															)}
															data-selected={isSelected ? 'true' : undefined}
														>
															{size}
														</Button>
													</li>
												);
											})}
										</ul>

										<span className="text-primary-700 text-sm opacity-0 group-has-[.buy-together-buy-button:hover]/hover-buy-button:group-[&:not(:has([data-selected=true]))]/input-checked:opacity-100">
											Escolha uma opção antes de comprar
										</span>
									</div>
								</div>

								<h4 className="text-neutral-0 mt-4 line-clamp-2 h-12 text-base leading-normal font-bold text-ellipsis">
									{displayName}
								</h4>

								<div className="mt-2 flex items-center justify-center gap-x-2 md:justify-start">
									{hasDiscount && (
										<span className="text-neutral-2 text-sm line-through">
											De: {formatPrice(listPrice)}
										</span>
									)}
									<span className="text-primary-700 text-lg font-extrabold">
										{hasDiscount ? <>Por: {formatPrice(price)}</> : formatPrice(price || 0)}
									</span>
								</div>
							</div>
						</SliderItem>
					);
				})}
			</Slider>

			<SliderJS rootId={sliderRootId} infinite />
		</li>
	);
};
