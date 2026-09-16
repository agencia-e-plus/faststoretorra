import { sendAnalyticsEvent } from '@faststore/sdk';
import { useId } from 'react';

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

const DESKTOP_BANNER = { width: 604, height: 589 };
const MOBILE_BANNER = { width: 414, height: 370 };

function bannerGaAttributes(ga?: GAEvent): Record<string, string> {
	if (!ga) return {};

	const out: Record<string, string> = {};
	if (ga.eventType) out['data-ga-event-type'] = ga.eventType;
	if (ga.promotionID) out['data-ga-promotion-id'] = ga.promotionID;
	if (ga.promotionName) out['data-ga-promotion-name'] = ga.promotionName;
	if (ga.locationID) out['data-ga-location-id'] = ga.locationID;
	if (ga.creativeName) out['data-ga-creative-name'] = ga.creativeName;
	if (ga.creativeSlot) out['data-ga-creative-slot'] = ga.creativeSlot;
	return out;
}

export interface BannerShelfProps {
	sectionProps: SectionProps;
	title?: string;
	desktopSrc: string;
	mobileSrc: string;
	alt?: string;
	href?: string;
	searchProps: SearchProps;
	itemListId?: string;
	itemListName?: string;
	gaEvent?: GAEvent;
	backgroundColor?: string;
	skipLazyLoadingSection?: boolean;
}

const BannerShelfImage = ({
	desktopSrc,
	mobileSrc,
	alt,
	href,
	gaEvent,
}: Pick<BannerShelfProps, 'desktopSrc' | 'mobileSrc' | 'alt' | 'href' | 'gaEvent'>) => {
	const gaAttrs = bannerGaAttributes(gaEvent);
	const picture = (
		<picture>
			<source
				srcSet={mobileSrc}
				media="(max-width: 1023px)"
				width={MOBILE_BANNER.width}
				height={MOBILE_BANNER.height}
			/>
			<source
				srcSet={desktopSrc}
				media="(min-width: 1024px)"
				width={DESKTOP_BANNER.width}
				height={DESKTOP_BANNER.height}
			/>
			<img
				className="h-auto w-full transition-all duration-[400ms] ease-in-out lg:w-[604px] lg:hover:scale-[101%]"
				src={desktopSrc}
				alt={alt ?? ''}
				width={DESKTOP_BANNER.width}
				height={DESKTOP_BANNER.height}
				loading="lazy"
				decoding="async"
			/>
		</picture>
	);

	return (
		<div
			aria-label="Imagem"
			className="flex shrink-0 items-center overflow-hidden brightness-90 transition-all duration-[400ms] ease-in-out hover:brightness-100"
		>
			{href ? (
				<BannerLink href={href} aria-label={alt} className="relative block" {...gaAttrs}>
					{picture}
				</BannerLink>
			) : (
				<div className="relative block" {...gaAttrs}>
					{picture}
				</div>
			)}
		</div>
	);
};

export const BannerShelf = (props: BannerShelfProps) => {
	const {
		sectionProps,
		title,
		desktopSrc,
		mobileSrc,
		alt,
		href,
		searchProps,
		itemListId,
		itemListName,
		gaEvent,
		backgroundColor,
	} = props;
	const { products, isLoading } = useProducts(searchProps);
	const id = `torra-banner-shelf-${useId().replace(/:/g, '')}`;

	if (isLoading) {
		return (
			<Section {...sectionProps} className="flex justify-center py-10">
				<Loader />
			</Section>
		);
	}

	if (products.length === 0) return null;

	return (
		<Section {...sectionProps} className="w-full">
			<div
				className="mb-14 w-full pb-[42px] lg:pb-[14px]"
				style={backgroundColor ? { backgroundColor } : undefined}
			>
				<div className="mx-auto flex max-w-[1250px] justify-center pt-5 pb-6 lg:justify-start">
					{title ? (
						<h2 className="font-lato text-center text-2xl font-extrabold text-black lg:text-start">
							{title}
						</h2>
					) : null}
				</div>
				<div className="font-lato mx-auto max-w-[1250px] pb-0 lg:bg-white lg:px-[15px] lg:pt-4 lg:pb-9">
					<div className="flex flex-col items-center gap-[14px] px-0 lg:flex-row lg:items-start lg:gap-[12px]">
						<BannerShelfImage
							desktopSrc={desktopSrc}
							mobileSrc={mobileSrc}
							alt={alt}
							href={href}
							gaEvent={gaEvent}
						/>

						<div
							id={id}
							className="relative grid translate-x-[9px] grid-cols-[48px_1fr_48px] bg-white px-[10px] py-[10px] lg:translate-x-0 lg:px-1 lg:py-0"
						>
							<Slider className="carousel col-span-full row-start-2 row-end-5 items-start gap-x-[9px]">
								{products.map((product, index) => (
									<SliderItem
										key={product.id}
										index={index}
										className="carousel-item group w-[270px] sm:w-[292px]"
									>
										<ProductCard
											product={product}
											index={index}
											selectItemList={{
												id: itemListId ?? 'banner_shelf',
												name: itemListName ?? title ?? 'Banner Shelf',
											}}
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
															name: itemListName ?? title ?? 'Banner Shelf',
															pageType: 'showcase',
														},
													},
												});
											}}
										/>
									</SliderItem>
								))}
							</Slider>

							<div className="absolute top-[208px] left-[10px] z-50 hidden cursor-pointer lg:block">
								<PrevButton>
									<Icon
										className="hover:text-neutral-1 cursor-pointer text-white transition-all duration-[400ms] ease-in-out"
										width={34}
										height={34}
										id="ArrowLeftCircleBg"
										strokeWidth={3}
									/>
								</PrevButton>
							</div>
							<div className="absolute top-[208px] right-[10px] z-50 hidden cursor-pointer lg:block">
								<NextButton>
									<Icon
										className="hover:text-neutral-1 cursor-pointer text-white transition-all duration-[400ms] ease-in-out"
										width={34}
										height={34}
										id="ArrowRightCircleBg"
										strokeWidth={3}
									/>
								</NextButton>
							</div>

							<div className="absolute -bottom-[26px] left-1/2 grid w-full -translate-x-1/2 place-items-center lg:-bottom-5">
								<ul className="carousel z-10 flex flex-wrap justify-center gap-2">
									{products.map((product, index) => (
										<li key={`${id}-dot-${product.id}`} className="carousel-item">
											<Dot
												index={index}
												className="lg:bg-neutral-3 lg:data-active:bg-primary-700 h-[4.87px] w-4 rounded bg-white data-active:w-12 data-active:bg-white"
											/>
										</li>
									))}
								</ul>
							</div>

							<SliderJS rootId={id} />
						</div>
					</div>
				</div>
			</div>
		</Section>
	);
};
