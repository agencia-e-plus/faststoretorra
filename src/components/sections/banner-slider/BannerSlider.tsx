import { useId } from 'react';

import { Section, type SectionProps } from '../../ui/Section';
import { Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerSliderControls } from './BannerSliderControls';
import { BannerSliderDots } from './BannerSliderDots';
import { BannerSliderSlideItem } from './BannerSliderSlideItem';
import type { BannerSliderDimensionMode } from './banner-slider-dimension-presets';
import type { BannerSliderSlide } from './banner-slider.types';
import { resolveSlides } from './resolve-slides';
import { useMatching } from '../../../hooks/useMatching';

export interface BannerSliderProps {
	sectionProps: SectionProps;
	/** Dimensões usadas para width/height das imagens (LCP e layout). */
	mode: BannerSliderDimensionMode;
	banners: BannerSliderSlide[];
	/** Intervalo do autoplay em segundos (0 ou omitido desliga). */
	interval?: number;
	infinite?: boolean;
	/** Primeiro slide com prioridade de carregamento (LCP). */
	preload?: boolean;
	skipLazyLoadingSection?: boolean;
}

export type { BannerSliderDimensionMode } from './banner-slider-dimension-presets';
export type { BannerSliderSlideGaEvent, BannerSliderSlide } from './banner-slider.types';

export const BannerSlider = (props: BannerSliderProps) => {
	const { sectionProps, mode, banners: bannersProp, interval = 0, infinite = false, preload = false } = props;
	const banners = useMatching(bannersProp);
	const sliderId = `torra-banner-slider-${useId().replace(/:/g, '')}`;
	const images = resolveSlides(mode, banners, preload);

	if (!images.length) {
		return null;
	}

	const shouldRenderControls = images.length > 1;
	const shouldRenderDots = images.length > 1;
	const intervalMs = interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div id={sliderId} className="relative flex">
				<Slider className="col-span-full row-span-full flex w-full snap-x snap-mandatory gap-6 overflow-x-auto">
					{images.map((image, idx) => (
						<BannerSliderSlideItem
							key={`${image.desktop}-${image.mobile}-${idx}`}
							image={image}
							idx={idx}
						/>
					))}
				</Slider>

				{shouldRenderControls ? <BannerSliderControls /> : null}
				{shouldRenderDots ? <BannerSliderDots length={images.length} /> : null}

				<SliderJS rootId={sliderId} interval={intervalMs} infinite={infinite} />
			</div>
		</Section>
	);
};
