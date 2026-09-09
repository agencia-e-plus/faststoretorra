import { BannerLink } from '../../ui/BannerLink';
import { SliderItem } from '../../ui/slider';
import type { BannerNewsCarrouselBanner } from './banner-news-carrousel.types';

const DIMENSIONS = { width: 401, height: 280 };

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

export interface BannerNewsCarrouselSlideItemProps {
	banner: BannerNewsCarrouselBanner;
	index: number;
	isMobile: boolean;
}

export const BannerNewsCarrouselSlideItem = ({ banner, index, isMobile }: BannerNewsCarrouselSlideItemProps) => {
	const href = isMobile ? (banner.hrefMobile ?? banner.href) : banner.href;
	const alt = isMobile ? (banner.altMobile ?? banner.alt) : banner.alt;
	const mobileSrc = banner.mobile || banner.desktop;
	const gaAttrs = bannerGaAttributes(banner.gaEvent);
	const picture = (
		<picture>
			<source srcSet={mobileSrc} media="(max-width: 768px)" width={DIMENSIONS.width} height={DIMENSIONS.height} />
			<source
				srcSet={banner.desktop}
				media="(min-width: 769px)"
				width={DIMENSIONS.width}
				height={DIMENSIONS.height}
			/>
			<img
				src={banner.desktop}
				alt={alt ?? ''}
				width={DIMENSIONS.width}
				height={DIMENSIONS.height}
				loading="lazy"
				decoding="async"
			/>
		</picture>
	);

	return (
		<SliderItem index={index} className="carousel-item group w-[401px] pr-4 lg:pr-0">
			{href ? (
				<BannerLink href={href} aria-label={alt} {...gaAttrs}>
					{picture}
				</BannerLink>
			) : (
				<div {...gaAttrs}>{picture}</div>
			)}
		</SliderItem>
	);
};
