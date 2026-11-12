import { useId, useMemo, useRef } from 'react';

import { useProducts } from '../../../hooks/useProducts';
import { useWishlist } from '../../../hooks/useWishlist';
import { useDevice } from '../../../hooks/useDevice';
import { sendAddToWishlistEvent } from '../../../sdk/analytics';
import { useShelfItemList } from '../../../sdk/analytics/useShelfItemList';
import type { Product } from '../../../sdk/vtex/product';
import { ProductCard } from '../../common/product-card';
import { Icon } from '../../ui/Icon';
import { Section, SectionProps } from '../../ui/Section';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

/** Intelligent Search aceita até 50 ids no operador `product:`. */
const MAX_PRODUCTS = 50;

export interface WishListShelfProps {
	sectionProps?: SectionProps;
	title?: string;
	quantity?: number;
	carousel?: boolean;
	itemListId?: string;
	itemListName?: string;
}

const uniqueProductIds = (items: { productId: string; skuId: string }[], limit: number) => {
	const seen = new Set<string>();
	const productIds: string[] = [];
	const skuByProductId = new Map<string, string>();

	for (const item of items) {
		if (!item.productId || seen.has(item.productId)) continue;
		seen.add(item.productId);
		skuByProductId.set(item.productId, item.skuId);
		productIds.push(item.productId);
		if (productIds.length >= limit) break;
	}

	return { productIds, skuByProductId };
};

const orderWishlistProducts = (
	products: Product[],
	productIds: string[],
	skuByProductId: Map<string, string>,
): Product[] => {
	const byGroupId = new Map<string, Product>();

	for (const product of products) {
		const groupId = product.isVariantOf?.productGroupID;
		if (groupId && !byGroupId.has(groupId)) byGroupId.set(groupId, product);
	}

	return productIds.flatMap((productId) => {
		const product = byGroupId.get(productId);
		if (!product) return [];

		const skuId = skuByProductId.get(productId);
		if (!skuId || product.sku === skuId) return [product];

		return [{ ...product, sku: skuId }];
	});
};

export const WishListShelf = (props: WishListShelfProps) => {
	const { sectionProps, title, quantity = 8, carousel = true, itemListId, itemListName } = props;

	const limit = Math.max(1, Math.min(quantity, MAX_PRODUCTS));

	const { items, isLoggedIn } = useWishlist();
	const { productIds, skuByProductId } = useMemo(() => uniqueProductIds(items, limit), [items, limit]);

	const { products: rawProducts } = useProducts(
		{ type: 'products', products: productIds, first: Math.max(productIds.length, 1) },
		{ doNotRun: !isLoggedIn || productIds.length === 0 },
	);

	const products = useMemo(
		() => orderWishlistProducts(rawProducts, productIds, skuByProductId),
		[rawProducts, productIds, skuByProductId],
	);

	const { isMobile } = useDevice();
	const id = useId();
	const shelfRef = useRef<HTMLDivElement>(null);
	const itemList = useShelfItemList(shelfRef, products, {
		id: itemListId,
		name: itemListName,
		title,
		fallbackId: 'wishlist_shelf',
		fallbackName: 'Vitrine de Favoritos',
	});

	if (!isLoggedIn || products.length === 0) return null;

	const renderCard = (product: Product, index: number) => (
		<ProductCard
			product={product}
			index={index}
			selectItemList={itemList}
			onWishlistAdd={() =>
				sendAddToWishlistEvent({
					product,
					index,
					item_list_id: itemList.id,
					item_list_name: itemList.name,
				})
			}
		/>
	);

	const itemsPerPage = isMobile ? 1 : 4;
	const pageCount = Math.ceil(products.length / itemsPerPage);

	return (
		<Section {...sectionProps} className="flex justify-center px-4">
			<div
				className="container-center group/shelf flex flex-col gap-4"
				id={id}
				ref={shelfRef}
				data-wishlist-shelf="true"
			>
				{title ? (
					<div className="flex w-full items-center justify-center">
						<h2 className="font-lato text-neutral-0 text-center text-2xl font-extrabold">{title}</h2>
					</div>
				) : null}

				{carousel ? (
					<>
						<div className="relative">
							<div className="container mx-auto grid grid-cols-[48px_1fr_48px] px-0">
								<Slider className="carousel col-span-full row-start-2 row-end-5 gap-2 lg:gap-x-4">
									{products.map((product, index) => (
										<SliderItem
											key={product.id}
											index={index}
											className="group/slide carousel-item w-full max-w-[90%] md:w-[calc((100%-16px)/3)] lg:w-[calc((100%-48px)/4)] lg:pr-0"
										>
											{renderCard(product, index)}
										</SliderItem>
									))}
								</Slider>

								<div className="absolute top-[215px] left-[10px] z-10 hidden lg:block">
									<PrevButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowLeftCircleBg"
											strokeWidth={3}
										/>
									</PrevButton>
								</div>
								<div className="absolute top-[215px] right-[13px] z-10 hidden lg:block">
									<NextButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowRightCircleBg"
											strokeWidth={3}
										/>
									</NextButton>
								</div>
							</div>
						</div>

						<div className="grid h-fit w-full place-items-center">
							<ul className="z-10 flex flex-wrap justify-center gap-2">
								{Array.from({ length: pageCount }, (_, pageIdx) => (
									<li key={pageIdx} className="flex">
										<Dot
											index={pageIdx}
											className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded transition-colors duration-300 data-active:w-12"
										/>
									</li>
								))}
							</ul>
						</div>

						<SliderJS rootId={id} dotPageStride={itemsPerPage} />
					</>
				) : (
					<ul className="desktop:grid-cols-4 desktop:gap-3 desktop:gap-y-5 grid w-full grid-cols-2 items-stretch gap-2 gap-y-6 md:grid-cols-3">
						{products.map((product, index) => (
							<li key={product.id} className="flex">
								{renderCard(product, index)}
							</li>
						))}
					</ul>
				)}
			</div>
		</Section>
	);
};
