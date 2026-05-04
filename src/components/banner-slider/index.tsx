import { BannerSlider as BannerSliderComponent, BannerSliderProps } from './BannerSlider';

import { BANNER_SLIDER_MOCK } from './banner-slider.mock';

export const BannerSlider = (_props: BannerSliderProps) => {
	return <BannerSliderComponent {..._props} />;
};

export { BannerSliderSchema } from './banner-slider-schemas';
