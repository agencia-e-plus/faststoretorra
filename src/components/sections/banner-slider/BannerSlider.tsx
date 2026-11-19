import { useId } from 'react';

import { Section, type SectionProps } from '../../ui/Section';
import { Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerSliderControls } from './BannerSliderControls';
import { BannerSliderDots } from './BannerSliderDots';
import { BannerSliderLcpHints } from './BannerSliderLcpHints';
import { BannerSliderSlideItem } from './BannerSliderSlideItem';
import {
	bannerSliderAspectRatioClass,
	dimensionPresets,
	type BannerSliderDimensionMode,
} from './banner-slider-dimension-presets';
import type { BannerSliderSlide } from './banner-slider.types';
import { resolveSlides } from './resolve-slides';
import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';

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
	const {
		sectionProps,
		mode = '1920x550 | 570x650',
		banners: bannersProp,
		interval = 0,
		infinite = false,
		preload = true,
	} = props;
	const banners = useMatching(bannersProp);
	const sliderId = `torra-banner-slider-${useId().replace(/:/g, '')}`;
	const images = resolveSlides(mode, banners, preload);
	const hasPlpFilter = usePlpQueryHasFilter();

	if (hasPlpFilter || !images.length) {
		return null;
	}

	const shouldRenderControls = images.length > 1;
	const shouldRenderDots = images.length > 1;
	const intervalMs = interval > 0 ? interval * 1000 : undefined;
	const preset = dimensionPresets[mode];

	return (
		<Section {...sectionProps}>
			{preload && images[0] ? <BannerSliderLcpHints slide={images[0]} /> : null}
			<style
				dangerouslySetInnerHTML={{
					__html: `#${sliderId}{aspect-ratio:${preset.mobile.width}/${preset.mobile.height};width:100%}@media (min-width:768px){#${sliderId}{aspect-ratio:${preset.desktop.width}/${preset.desktop.height}}}`,
				}}
			/>
			<div
				id={sliderId}
				data-banner-slider={mode}
				className={`relative w-full overflow-hidden ${bannerSliderAspectRatioClass[mode]}`}
			>
				<Slider className="carousel carousel-center h-full w-full">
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
