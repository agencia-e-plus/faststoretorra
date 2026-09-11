import { dimensionPresets, type BannerSliderDimensionMode } from './banner-slider-dimension-presets';
import type { BannerSliderSlide } from './banner-slider.types';

export type ResolvedSlide = BannerSliderSlide & {
	layout: {
		desktop: { width: number; height: number };
		mobile: { width: number; height: number };
	};
	fetchPriority: 'high' | 'low' | 'auto';
	loading: 'eager' | 'lazy';
	/** Slides after the first omit `src` until they enter the carousel viewport. */
	deferSrc: boolean;
};

export function resolveSlides(
	mode: BannerSliderDimensionMode,
	banners: BannerSliderSlide[],
	preload: boolean | undefined,
): ResolvedSlide[] {
	const preset = dimensionPresets[mode];

	return banners.map((banner, idx) => {
		const isFirst = idx === 0;
		return {
			...banner,
			fetchPriority: isFirst ? (preload ? 'high' : 'auto') : 'low',
			loading: isFirst ? 'eager' : 'lazy',
			deferSrc: !isFirst,
			layout: {
				desktop: { width: preset.desktop.width, height: preset.desktop.height },
				mobile: { width: preset.mobile.width, height: preset.mobile.height },
			},
		};
	});
}

export function resourceOrigin(url: string | undefined): string | undefined {
	if (!url || url.startsWith('/') || url.startsWith('data:')) return undefined;
	try {
		return new URL(url).origin;
	} catch {
		return undefined;
	}
}
