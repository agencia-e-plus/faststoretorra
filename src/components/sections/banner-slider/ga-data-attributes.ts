import type { BannerSliderSlideGaEvent } from './banner-slider.types';

export function gaDataAttributes(ga?: BannerSliderSlideGaEvent): Record<string, string> {
	if (!ga) return {};
	const out: Record<string, string> = {};
	if (ga.promotionID) out['data-ga-promotion-id'] = ga.promotionID;
	if (ga.promotionName) out['data-ga-promotion-name'] = ga.promotionName;
	if (ga.locationID) out['data-ga-location-id'] = ga.locationID;
	if (ga.creativeName) out['data-ga-creative-name'] = ga.creativeName;
	if (ga.creativeSlot) out['data-ga-creative-slot'] = ga.creativeSlot;
	return out;
}
