import type { Matchable } from '../../../sdk/matcher';
import type { BannerSliderSlide } from '../banner-slider/banner-slider.types';
import type { SectionProps } from '../../ui/Section';
import type { BannerSliderDimensionMode } from '../banner-slider/banner-slider-dimension-presets';

export interface CampaignCarouselPLPGroup extends Matchable {
	label?: string;
	images?: BannerSliderSlide[];
	/** Priorizar primeiro slide (LCP) do grupo. */
	preload?: boolean;
	/** Intervalo de autoplay em segundos (0 desliga). */
	interval?: number;
}

export interface CampaignCarouselPLPProps {
	sectionProps: SectionProps;
	mode: BannerSliderDimensionMode;
	groups?: CampaignCarouselPLPGroup[];
	skipLazyLoadingSection?: boolean;
}
