import { BannerSlider as BannerSliderComponent, BannerSliderProps } from './BannerSlider';

import { BANNER_SLIDER_MOCK } from './banner-slider.mock';

export const BannerSlider = (_props: BannerSliderProps) => {
	return <BannerSliderComponent {...BANNER_SLIDER_MOCK} />;
};

export { BannerSliderSchema } from './banner-slider-schemas';
