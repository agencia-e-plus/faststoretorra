import { useEffect, useRef, useState } from 'react';

import type { ResolvedSlide } from './resolve-slides';

interface BannerSliderPictureProps {
	image: ResolvedSlide;
}

export const BannerSliderPicture = ({ image }: BannerSliderPictureProps) => {
	const pictureRef = useRef<HTMLPictureElement>(null);
	const [loadSrc, setLoadSrc] = useState(!image.deferSrc);

	useEffect(() => {
		if (!image.deferSrc || loadSrc) return;

		const picture = pictureRef.current;
		const slide = picture?.closest('[data-slider-item]');
		const slider = picture?.closest('[data-slider]');
		if (!slide || !slider) {
			setLoadSrc(true);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setLoadSrc(true);
					observer.disconnect();
				}
			},
			{ root: slider, threshold: 0.01 },
		);
		observer.observe(slide);
		return () => observer.disconnect();
	}, [image.deferSrc, loadSrc]);

	return (
		<picture ref={pictureRef} className="block h-full w-full">
			<source
				srcSet={loadSrc ? image.desktop : undefined}
				media="(min-width: 768px)"
				width={image.layout.desktop.width}
				height={image.layout.desktop.height}
			/>
			<img
				className="h-full w-full object-cover"
				src={loadSrc ? image.mobile : undefined}
				alt={image.alt}
				width={image.layout.mobile.width}
				height={image.layout.mobile.height}
				loading={image.loading}
				fetchPriority={image.fetchPriority}
				decoding={image.deferSrc ? 'async' : 'sync'}
			/>
		</picture>
	);
};
