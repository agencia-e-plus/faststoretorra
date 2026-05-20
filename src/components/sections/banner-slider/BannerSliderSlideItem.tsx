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
		<picture className="block w-full">
			<source
				srcSet={image.desktop}
				media="(min-width: 768px)"
				width={image.layout.desktop.width}
				height={image.layout.desktop.height}
			/>
			<img
				className="w-full"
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
		<SliderItem index={idx} className="carousel-item w-full">
			<div className="relative h-auto min-w-screen overflow-y-hidden">
				{image.href ? (
					<a
						href={image.href}
						target={image.target ? '_blank' : '_self'}
						rel={image.target ? 'noopener noreferrer' : undefined}
						aria-label={image.alt}
						className="block w-full"
						{...gaAttrs}
					>
						{picture}
					</a>
				) : (
					<div className="block w-full" {...gaAttrs}>
						{picture}
					</div>
				)}
			</div>
		</SliderItem>
	);
};
