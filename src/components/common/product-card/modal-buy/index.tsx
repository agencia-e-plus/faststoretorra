'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { SIZE_ORDER } from '../../../../constants';
import { useCart } from '../../../../hooks/useCart';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';
import { useModalBuy } from '../../../../hooks/useModalBuy';
import { useUI } from '../../../../hooks/useUI';
import { formatPrice } from '../../../../sdk/format';
import { productLink } from '../../../../sdk/productLink';
import { Product, getProductPricing, getProductSizes, productImageAlt } from '../../../../sdk/vtex/product';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';
import { Image } from '../../../ui/Image';
import WishlistButton from '../../wishlist/WishlistButton';
import { NextButton, PrevButton, Slider, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';
import { ModalBuySimilars } from './ModalBuySimilars';
import { createCatalogImageLoader } from '../../../../utils/catalogImage';
import type { ProductCardSelectItemList } from '../selectItemList';

const IMAGE_WIDTH = 163;
const IMAGE_HEIGHT = 203;
const imageLoader = createCatalogImageLoader(IMAGE_WIDTH, IMAGE_HEIGHT);

const ModalBuyProductImages = ({ product }: { product: Product }) => {
	const id = useId();
	const images = product.image ?? [];

	if (images.length === 0) return null;

	return (
		<div id={id} className="min-h-[205px] px-3">
			<div className="relative flex items-center">
				<Slider className="carousel flex w-full">
					{images.map((image, index) => {
						if (!image.url) return null;

						return (
							<SliderItem
								key={index}
								className="carousel-item shrink-0 overflow-hidden px-1"
								index={index}
							>
								<Image
									loader={imageLoader}
									src={image.url}
									alt={productImageAlt(product, index)}
									width={IMAGE_WIDTH}
									height={IMAGE_HEIGHT}
								/>
							</SliderItem>
						);
					})}
				</Slider>

				<div className="absolute left-[-25px] flex items-center justify-center">
					<PrevButton className="p-3" disabled>
						<Icon width={12} height={12} id="ChevronLeft" strokeWidth={3} className="text-black" />
					</PrevButton>
				</div>
				<div className="absolute right-[-25px] flex items-center justify-center">
					<NextButton className="p-3" disabled>
						<Icon width={12} height={12} id="ChevronRight" strokeWidth={3} className="text-black" />
					</NextButton>
				</div>
			</div>
			<SliderJS rootId={id} />
		</div>
	);
};

const ModalBuySizes = ({
	product,
	selectedSkuId,
	onSelect,
	hasTriedToBuy,
}: {
	product: Product;
	selectedSkuId: string | null;
	onSelect: (skuId: string) => void;
	hasTriedToBuy: boolean;
}) => {
	const sizes = useMemo(() => getProductSizes(product), [product.id]);

	const sortedSizes = useMemo(
		() =>
			sizes
				.filter(({ inStock }) => inStock)
				.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)),
		[sizes],
	);

	if (sortedSizes.length === 0) return null;

	return (
		<>
			<span className="text-grey-800 mb-1 block text-[12px]">Escolha seu tamanho:</span>
			<ul className="flex flex-wrap items-center gap-2">
				{sortedSizes.map(({ size, skuId }) => {
					const isSelected = skuId === selectedSkuId;

					return (
						<li key={skuId}>
							<Button
								type="button"
								disabled={isSelected}
								data-tried-to-buy={hasTriedToBuy ? 'true' : undefined}
								onClick={(event) => {
									event.preventDefault();
									event.stopPropagation();
									onSelect(skuId);
								}}
								className={twMerge(
									'border-neutral-3 text-neutral-1 font-lato h-[35px] border bg-transparent p-2 px-2 text-sm font-semibold',
									'disabled:bg-primary-700 disabled:cursor-default disabled:border-none disabled:text-white',
									hasTriedToBuy && !selectedSkuId && 'border-danger-500',
								)}
							>
								{size}
							</Button>
						</li>
					);
				})}
			</ul>
		</>
	);
};

export const ModalBuy = () => {
	const { selectedProduct, selectedSkuId, setSelectedSkuId, closeModal, addToCartAnalytics } = useModalBuy();
	const { pixDiscount } = useGlobalConfig();
	const { addItem, isSyncing } = useCart();
	const { setCartVisible } = useUI();
	const [hasTriedToBuy, setHasTriedToBuy] = useState(false);

	const isOpen = selectedProduct !== null;

	useEffect(() => {
		if (!isOpen) {
			document.documentElement.classList.remove('overflow-hidden');
			return;
		}

		document.documentElement.classList.add('overflow-hidden');

		return () => {
			document.documentElement.classList.remove('overflow-hidden');
		};
	}, [isOpen]);

	useEffect(() => {
		if (!selectedProduct) return;

		const availableSizes = getProductSizes(selectedProduct).filter(({ inStock }) => inStock);
		setSelectedSkuId(availableSizes.length === 1 ? (availableSizes[0]?.skuId ?? null) : null);
		setHasTriedToBuy(false);
	}, [selectedProduct?.id, setSelectedSkuId]);

	if (!selectedProduct) {
		return (
			<div
				className={twMerge('fixed bottom-0 left-0 z-[70] w-full duration-300 lg:hidden', 'translate-y-full')}
			/>
		);
	}

	const { isAvailable, listPrice, price, bestInstallment } = getProductPricing(selectedProduct);
	const availableSizes = getProductSizes(selectedProduct).filter(({ inStock }) => inStock);
	const href = productLink(selectedProduct);
	const installment =
		bestInstallment && bestInstallment.billingDuration > 1 && bestInstallment.billingIncrement != null
			? bestInstallment
			: null;

	const handleClose = () => {
		closeModal();
		setHasTriedToBuy(false);
	};

	const handleAddToCart = async () => {
		if (!selectedSkuId) {
			setHasTriedToBuy(true);
			return;
		}

		await addItem(selectedProduct, selectedSkuId, undefined, addToCartAnalytics ?? undefined);
		setCartVisible(true);
		handleClose();
	};

	return (
		<>
			{isOpen ? (
				<div className="fixed inset-0 z-[60] bg-black opacity-50 lg:hidden" onClick={handleClose} />
			) : null}
			<div
				className={twMerge(
					'fixed bottom-0 left-0 z-[70] w-full duration-300 lg:hidden',
					isOpen ? 'translate-y-0' : 'translate-y-full',
				)}
			>
				<div className="scroll-height relative grid w-full bg-white px-2 pt-12 pb-7">
					<ModalBuyProductImages product={selectedProduct} />

					<div className="w-full max-w-[95vw]">
						<div className="flex items-start">
							<div className="relative flex flex-1 flex-col px-3 pt-1 md:gap-0">
								{isAvailable ? (
									<div className="flex flex-col gap-1">
										<div className="flex flex-row items-center gap-x-2">
											{listPrice > price ? (
												<div className="text-light text-neutral-2 text-sm line-through">
													{formatPrice(listPrice)}
												</div>
											) : null}
											<div className="text-primary-700 font-lato text-lg font-extrabold">
												{formatPrice(price)}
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

										{Boolean(pixDiscount) && pixDiscount! > 0 ? (
											<div className="text-neutral-1 text-sm">
												<span>ou</span> <strong>{pixDiscount}%</strong>{' '}
												<strong>de desconto no Pix</strong>
											</div>
										) : null}
									</div>
								) : (
									<div className="text-neutral-1 font-lato flex flex-col gap-2">
										<span className="text-lg font-extrabold">Produto Indisponível</span>
										<Link href={href} className="text-sm font-semibold hover:underline">
											Avise-me quando estiver disponível!
										</Link>
									</div>
								)}
							</div>

							<div className="mt-2 flex items-center">
								<Link href={href} className="bg-primary-700 mr-1 flex">
									<span className="p-2 text-sm font-medium text-white">Ver Descrição</span>
								</Link>
								<WishlistButton
									productGroupID={selectedProduct.isVariantOf.productGroupID}
									productID={selectedProduct.sku}
								/>
							</div>
						</div>

						<ModalBuySimilars product={selectedProduct} />

						{availableSizes.length > 0 ? (
							<div className="p-3">
								<ModalBuySizes
									product={selectedProduct}
									selectedSkuId={selectedSkuId}
									hasTriedToBuy={hasTriedToBuy}
									onSelect={(skuId) => {
										setSelectedSkuId(skuId);
										setHasTriedToBuy(false);
									}}
								/>

								<div className="relative">
									<Button
										type="button"
										disabled={!isAvailable}
										loading={isSyncing}
										onClick={handleAddToCart}
										className="addToShelf bg-success-700 hover:bg-success-600 font-lato mt-3 flex h-[33px] w-full items-center justify-center gap-2 border-transparent text-sm font-bold text-white transition-colors disabled:opacity-50"
									>
										<Icon id="Bag" width={22} height={22} />
										Comprar
									</Button>
									{!selectedSkuId ? (
										<strong
											data-tried-to-buy={hasTriedToBuy ? 'true' : undefined}
											className="text-neutral-2 data-[tried-to-buy=true]:text-primary-700 font-lato absolute bottom-[-20px] left-0 text-center text-sm"
										>
											Selecione o tamanho
										</strong>
									) : null}
								</div>
							</div>
						) : null}

						<Button
							type="button"
							className="absolute top-4 right-4"
							onClick={handleClose}
							aria-label="Fechar modal de compra"
						>
							<Icon id="XMark" className="text-neutral-0" width={24} height={24} />
						</Button>
					</div>
				</div>
			</div>
		</>
	);
};

export interface ModalBuyTriggerProps {
	product: Product;
	selectItemList?: ProductCardSelectItemList;
	index?: number;
}

export const ModalBuyTrigger = ({ product, selectItemList, index }: ModalBuyTriggerProps) => {
	const { openProduct } = useModalBuy();

	const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		openProduct(
			product,
			selectItemList
				? {
						index,
						item_list_id: selectItemList.id,
						item_list_name: selectItemList.name,
						categories: selectItemList.categories,
					}
				: undefined,
		);
	};

	return (
		<button
			type="button"
			className="product-buy-button bg-success-700 flex h-[34px] w-[34px] items-center justify-center rounded-[60px]"
			onClick={handleClick}
			id={product.id}
			aria-label="Comprar produto"
		>
			<Icon id="Bag" width={16} height={16} className="text-white" />
		</button>
	);
};
