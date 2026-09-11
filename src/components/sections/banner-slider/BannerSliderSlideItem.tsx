import { BannerLink } from '../../ui/BannerLink';
import { SliderItem } from '../../ui/slider';
import { gaDataAttributes } from './ga-data-attributes';
import type { ResolvedSlide } from './resolve-slides';

export interface BannerSliderSlideItemProps {
	image: ResolvedSlide;
	idx: number;
}

export const BannerSliderSlideItem = ({ image, idx }: BannerSliderSlideItemProps) => {
	const gaAttrs = gaDataAttributes(image.gaEvent);
	const picture = (
		<picture className="block h-full w-full">
			<source
				srcSet={image.desktop}
				media="(min-width: 768px)"
				width={image.layout.desktop.width}
				height={image.layout.desktop.height}
			/>
			<img
				className="h-full w-full object-cover"
				src={image.mobile}
				alt={image.alt}
				width={image.layout.mobile.width}
				height={image.layout.mobile.height}
				loading={image.loading}
				fetchPriority={image.fetchPriority}
				decoding="async"
			/>
		</picture>
	);

	return (
		<SliderItem index={idx} className="carousel-item h-full w-full">
			<div className="relative h-full min-w-screen overflow-hidden">
				{image.href ? (
					<BannerLink
						href={image.href}
						openInNewTab={image.target}
						aria-label={image.alt}
						className="block h-full w-full"
						{...gaAttrs}
					>
						{picture}
					</BannerLink>
				) : (
					<div className="block h-full w-full" {...gaAttrs}>
						{picture}
					</div>
				)}
			</div>
		</SliderItem>
	);
};
