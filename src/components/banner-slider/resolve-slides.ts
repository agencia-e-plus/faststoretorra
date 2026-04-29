import { dimensionPresets, type BannerSliderDimensionMode } from './banner-slider-dimension-presets';
import type { BannerSliderSlide } from './banner-slider.types';

export type ResolvedSlide = BannerSliderSlide & {
	layout: {
		desktop: { width: number; height: number };
		mobile: { width: number; height: number };
	};
	fetchPriority: 'high' | 'low';
	loading: 'eager' | 'lazy';
};

export function resolveSlides(
	mode: BannerSliderDimensionMode,
	banners: BannerSliderSlide[],
	preload: boolean | undefined,
): ResolvedSlide[] {
	const preset = dimensionPresets[mode];

	return banners.map((banner, idx) => {
		const isFirst = idx === 0;
		const fetchPriority = isFirst && preload ? ('high' as const) : ('low' as const);
		const loading = isFirst && preload ? ('eager' as const) : ('lazy' as const);
		return {
			...banner,
			fetchPriority,
			loading,
			layout: {
				desktop: { width: preset.desktop.width, height: preset.desktop.height },
				mobile: { width: preset.mobile.width, height: preset.mobile.height },
			},
		};
	});
}
