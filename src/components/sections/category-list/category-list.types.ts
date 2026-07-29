import type { Matchable } from '../../../sdk/matcher';
import type { SectionProps } from '../../ui/Section';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';

export interface CategoryListCategory {
	src: string;
	alt?: string;
	href: string;
	label?: string;
	openInNewTab?: boolean;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface CategoryListGroup extends Matchable {
	title: string;
	categories: CategoryListCategory[];
}

export interface CategoryListProps {
	sectionProps: SectionProps;
	groups: CategoryListGroup[];
	/** Intervalo do autoplay em segundos (0 desliga). */
	interval?: number;
	skipLazyLoadingSection?: boolean;
}
