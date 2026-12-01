import { gaDataAttributes } from '../../../sdk/analytics/promotion';
import { optimizeDecoimsUrl } from '../../../utils/decoimsImage';
import { BannerLink } from '../../ui/BannerLink';
import { SliderItem } from '../../ui/slider';
import type { BannerNewsCarrouselBanner } from './banner-news-carrousel.types';

const DIMENSIONS = { width: 401, height: 280 };

export interface BannerNewsCarrouselSlideItemProps {
	banner: BannerNewsCarrouselBanner;
	index: number;
	isMobile: boolean;
}

export const BannerNewsCarrouselSlideItem = ({ banner, index, isMobile }: BannerNewsCarrouselSlideItemProps) => {
	const href = isMobile ? (banner.hrefMobile ?? banner.href) : banner.href;
	const alt = isMobile ? (banner.altMobile ?? banner.alt) : banner.alt;
	const mobileRaw = banner.mobile || banner.desktop;
	const desktop =
		optimizeDecoimsUrl(banner.desktop, { ...DIMENSIONS, quality: 'original' }) ?? banner.desktop;
	const mobileSrc =
		optimizeDecoimsUrl(mobileRaw, { ...DIMENSIONS, quality: 'original' }) ?? mobileRaw;
	const gaAttrs = gaDataAttributes(banner.gaEvent);
	const picture = (
		<picture>
			<source srcSet={mobileSrc} media="(max-width: 768px)" width={DIMENSIONS.width} height={DIMENSIONS.height} />
			<source
				srcSet={desktop}
				media="(min-width: 769px)"
				width={DIMENSIONS.width}
				height={DIMENSIONS.height}
			/>
			<img
				src={desktop}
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
