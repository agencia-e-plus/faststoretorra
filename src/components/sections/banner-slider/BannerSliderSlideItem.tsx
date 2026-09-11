import { BannerLink } from '../../ui/BannerLink';
import { SliderItem } from '../../ui/slider';
import { BannerSliderPicture } from './BannerSliderPicture';
import { gaDataAttributes } from './ga-data-attributes';
import type { ResolvedSlide } from './resolve-slides';

export interface BannerSliderSlideItemProps {
	image: ResolvedSlide;
	idx: number;
}

export const BannerSliderSlideItem = ({ image, idx }: BannerSliderSlideItemProps) => {
	const gaAttrs = gaDataAttributes(image.gaEvent);
	const picture = <BannerSliderPicture image={image} />;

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
