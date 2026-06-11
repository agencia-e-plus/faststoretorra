import { sendAnalyticsEvent } from '@faststore/sdk';
import { useId } from 'react';

import { useProducts } from '../../../hooks/useProducts';
import { mapProductToAnalyticsItem } from '../../../sdk/analytics';
import { getProductPricing } from '../../../sdk/vtex/product';
import { SearchProps, SearchPropsSchema } from '../../../sdk/vtex/search';
import { Icon } from '../../ui/Icon';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { type ProductCardSeal, ProductCardSealSchema } from '../../common/product-card/seal';
import { type ProductCardTimer, ProductCardTimerSchema } from '../../common/product-card/timer';
import { ProductCard } from '../../common/product-card';
import { PRODUCT_SHELF_MOCK } from './product-shelf.mock';
import { Loader } from '../../ui/Loader';
import { useDevice } from '../../../hooks/useDevice';

interface ProductShelfSeeMore {
	description?: string;
	href?: string;
}

export interface ProductShelfProps {
	sectionProps: SectionProps;
	title?: string;
	seeMore?: ProductShelfSeeMore;
	searchProps: SearchProps;
	itemListId?: string;
	itemListName?: string;
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
}

export const ProductShelf = (props: ProductShelfProps) => {
	const { sectionProps, title, seeMore, searchProps, seals, timers, itemListId, itemListName } = props;
	const { products } = useProducts(searchProps);
	const { isMobile } = useDevice();
	const id = useId();

	if (products.length === 0) return <Loader />;

	const itemsPerPage = isMobile ? 1 : 4;
	const pageCount = Math.ceil(products.length / itemsPerPage);

	return (
		<Section {...sectionProps} className="flex justify-center px-4">
			<div className="container-center group/shelf flex flex-col gap-4" id={id}>
				<div className="flex w-full items-center justify-center lg:justify-between">
					{title ? <h2 className="text-neutral-0 text-2xl font-extrabold">{title}</h2> : null}
					{seeMore?.href && seeMore?.description ? (
						<a
							href={seeMore.href}
							className="text-neutral-2 hidden items-center justify-center gap-1 font-bold underline lg:flex"
						>
							{seeMore.description}
							<Icon id="ArrowRight" width={8} height={15} className="text-neutral-2 mt-[3px]" />
						</a>
					) : null}
				</div>

				<div>
					<div className="relative">
						<div className="container mx-auto grid grid-cols-[48px_1fr_48px] px-0">
							<Slider className="carousel col-span-full row-start-2 row-end-5 gap-2 lg:gap-x-4">
								{products.map((product, index) => (
									<SliderItem
										key={product.id}
										index={index}
										className="group/slide carousel-item w-full max-w-[90%] md:w-[calc((100%-16px)/3)] lg:w-[calc((100%-48px)/4)] lg:pr-0"
									>
										<ProductCard
											product={product}
											seals={seals}
											timers={timers}
											onWishlistAdd={() => {
												const { price } = getProductPricing(product);
												sendAnalyticsEvent({
													name: 'add_to_wishlist',
													params: {
														items: [
															mapProductToAnalyticsItem({
																product,
																item_list_id: itemListId,
																item_list_name: itemListName,
															}),
														],
														value: price,
														// @ts-ignore
														view: {
															id: itemListId ?? 'product_shelf',
															name: itemListName ?? title ?? 'Prateleira de Produtos',
															pageType: 'showcase',
														},
													},
												});
											}}
										/>
									</SliderItem>
								))}
							</Slider>

							<>
								<div className="absolute top-[265px] left-[10px] z-10 hidden lg:block">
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
								<div className="absolute top-[265px] right-[13px] z-10 hidden lg:block">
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
							</>
						</div>
					</div>
				</div>

				<div className="grid h-fit w-full place-items-center">
					<ul className="z-10 flex flex-wrap justify-center gap-2">
						{Array.from({ length: pageCount }, (_, pageIdx) => (
							<Dot
								index={pageIdx}
								key={pageIdx}
								className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded duration-300 data-active:w-12"
							/>
						))}
					</ul>
				</div>

				{seeMore?.href && seeMore?.description ? (
					<a
						href={seeMore.href}
						className="text-neutral-2 flex w-full items-center justify-center gap-1 font-bold underline lg:hidden"
					>
						{seeMore.description}
						<Icon id="ArrowRight" width={8} height={15} className="text-neutral-2 mt-[3px]" />
					</a>
				) : null}

				<SliderJS rootId={id} dotPageStride={itemsPerPage} />
			</div>
		</Section>
	);
};

export const ProductShelfSchema: SchemaObject<ProductShelfProps> = {
	type: 'object',
	title: 'Product Shelf - Lojas Torra',
	default: PRODUCT_SHELF_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título da prateleira',
		},
		seeMore: {
			type: 'object',
			title: 'Link "Ver tudo"',
			properties: {
				description: {
					type: 'string',
					title: 'Texto',
				},
				href: {
					type: 'string',
					title: 'URL',
				},
			},
		},
		itemListId: {
			type: 'string',
			title: 'ID da lista (analytics)',
		},
		itemListName: {
			type: 'string',
			title: 'Nome da lista (analytics)',
		},
		seals: {
			type: 'array',
			title: 'Selos',
			items: ProductCardSealSchema,
		},
		timers: {
			type: 'array',
			title: 'Cronômetros',
			items: ProductCardTimerSchema,
		},
		searchProps: SearchPropsSchema,
	},
};
