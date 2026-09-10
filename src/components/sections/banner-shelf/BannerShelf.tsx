import { sendAnalyticsEvent } from '@faststore/sdk';
import { useId } from 'react';
import { twMerge } from 'tailwind-merge';

import { useDevice } from '../../../hooks/useDevice';
import { useProducts } from '../../../hooks/useProducts';
import { mapProductToAnalyticsItem } from '../../../sdk/analytics';
import { getProductPricing } from '../../../sdk/vtex/product';
import { SearchProps } from '../../../sdk/vtex/search';
import { ProductCard } from '../../common/product-card';
import { BannerLink } from '../../ui/BannerLink';
import { Icon } from '../../ui/Icon';
import { Loader } from '../../ui/Loader';
import { Section, SectionProps } from '../../ui/Section';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';

export interface BannerShelfBanner {
	/** Imagem usada no mobile (banner acima da prateleira). */
	srcMobile: string;
	/** Imagem usada no desktop (banner ao lado da prateleira). */
	srcDesktop?: string;
	alt?: string;
	href?: string;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface BannerShelfProps {
	sectionProps: SectionProps;
	title?: string;
	banner: BannerShelfBanner;
	/** Lado do banner no desktop. No mobile ele fica sempre acima. */
	bannerPosition?: 'left' | 'right';
	searchProps: SearchProps;
	itemListId?: string;
	itemListName?: string;
}

const BannerPicture = ({ banner }: { banner: BannerShelfBanner }) => {
	const srcDesktop = banner.srcDesktop || banner.srcMobile;

	const picture = (
		<picture className="block h-full w-full">
			<source media="(max-width: 1023px)" srcSet={banner.srcMobile} />
			<source media="(min-width: 1024px)" srcSet={srcDesktop} />
			<img
				className="h-auto w-full lg:h-full lg:object-cover"
				src={srcDesktop}
				alt={banner.alt ?? ''}
				loading="lazy"
				decoding="async"
			/>
		</picture>
	);

	/* No desktop o banner é posicionado de forma absoluta para que a altura da linha seja
	 * ditada pelo carrossel de produtos — a imagem acompanha essa altura com `object-cover`. */
	const wrapperClass = 'block w-full overflow-hidden lg:absolute lg:inset-0 lg:h-full';

	if (!banner.href) return <div className={wrapperClass}>{picture}</div>;

	return (
		<BannerLink
			href={banner.href}
			className={wrapperClass}
			aria-label={banner.alt || undefined}
			{...gaDataAttributes(banner.gaEvent)}
		>
			{picture}
		</BannerLink>
	);
};

export const BannerShelf = (props: BannerShelfProps) => {
	const { sectionProps, title, banner, bannerPosition = 'left', searchProps, itemListId, itemListName } = props;
	const { products } = useProducts(searchProps);
	const { isMobile } = useDevice();
	const id = useId();

	if (!banner?.srcMobile && !banner?.srcDesktop) return null;
	if (products.length === 0) return <Loader />;

	const itemsPerPage = isMobile ? 1 : 2;
	const pageCount = Math.ceil(products.length / itemsPerPage);

	return (
		<Section {...sectionProps} className="flex justify-center px-4">
			<div className="container-center flex flex-col gap-4" id={id}>
				{title ? (
					<h2 className="font-lato text-neutral-0 text-center text-2xl font-extrabold">{title}</h2>
				) : null}

				<div
					className={twMerge(
						'flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-6',
						bannerPosition === 'right' && 'lg:flex-row-reverse',
					)}
				>
					<div className="relative w-full lg:w-1/2 lg:shrink-0">
						<BannerPicture banner={banner} />
					</div>

					<div className="relative flex w-full flex-col gap-4 lg:w-1/2">
						<Slider className="carousel gap-2 lg:gap-4">
							{products.map((product, index) => (
								<SliderItem
									key={product.id}
									index={index}
									className="group/slide carousel-item w-[70%] shrink-0 md:w-[45%] lg:w-[calc((100%-16px)/2)]"
								>
									<ProductCard
										product={product}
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
														id: itemListId ?? 'banner_shelf',
														name: itemListName ?? title ?? 'Banner com Prateleira',
														pageType: 'showcase',
													},
												},
											});
										}}
									/>
								</SliderItem>
							))}
						</Slider>

						<div className="pointer-events-none absolute top-[35%] right-0 left-0 z-10 hidden justify-between lg:flex">
							<PrevButton className="pointer-events-auto -ml-4">
								<Icon
									className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
									width={34}
									height={34}
									id="ArrowLeftCircleBg"
									strokeWidth={3}
								/>
							</PrevButton>
							<NextButton className="pointer-events-auto -mr-4">
								<Icon
									className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
									width={34}
									height={34}
									id="ArrowRightCircleBg"
									strokeWidth={3}
								/>
							</NextButton>
						</div>

						<ul className="z-10 flex flex-wrap justify-center gap-2 pb-2">
							{Array.from({ length: pageCount }, (_, pageIdx) => (
								<Dot
									index={pageIdx}
									key={pageIdx}
									className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded duration-300 data-active:w-12"
								/>
							))}
						</ul>
					</div>
				</div>

				<SliderJS rootId={id} dotPageStride={itemsPerPage} />
			</div>
		</Section>
	);
};
