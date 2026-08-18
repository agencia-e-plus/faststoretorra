import type { Matchable } from '../../../sdk/matcher';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import type { SectionProps } from '../../ui/Section';

export interface BannerRowItem extends Matchable {
	desktop: string;
	mobile: string;
	alt?: string;
	href?: string;
	target?: boolean;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface BannerRowProps {
	sectionProps: SectionProps;
	/** Título opcional exibido acima da linha de banners. */
	title?: string;
	images?: BannerRowItem[];
	/** Intervalo do autoplay em segundos (0 ou omitido desliga). */
	interval?: number;
	skipLazyLoadingSection?: boolean;
}
