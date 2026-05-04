import { BannerSlider as BannerSliderComponent, BannerSliderProps } from './BannerSlider';

export const BannerSlider = (props: BannerSliderProps) => {
	return <BannerSliderComponent {...props} />;
};

export { BannerSliderSchema } from './banner-slider-schemas';
