import type { Matchable } from '../../../sdk/matcher';

export interface BannerSliderSlideGaEvent {
	promotionID?: string;
	promotionName?: string;
	locationID?: string;
	creativeName?: string;
	creativeSlot?: string;
}

export interface BannerSliderSlide extends Matchable {
	desktop: string;
	mobile: string;
	alt: string;
	href?: string;
	target?: boolean;
	gaEvent?: BannerSliderSlideGaEvent;
}
