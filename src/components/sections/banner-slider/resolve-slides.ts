import { optimizeDecoimsUrl } from '../../../utils/decoimsImage';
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
		const desktopLayout = {
			width: preset.desktop.width,
			height: preset.desktop.height,
		};
		const mobileLayout = {
			width: preset.mobile.width,
			height: preset.mobile.height,
		};
		return {
			...banner,
			desktop:
				optimizeDecoimsUrl(banner.desktop, {
					...desktopLayout,
					quality: 'original',
				}) ?? banner.desktop,
			mobile:
				optimizeDecoimsUrl(banner.mobile, {
					...mobileLayout,
					quality: 'original',
				}) ?? banner.mobile,
			fetchPriority: isFirst ? (preload ? 'high' : 'auto') : 'low',
			// Só o slider marcado como `preload` (o herói) carrega eager. Sem o `preload &&`, o
			// primeiro slide de QUALQUER slider da página disputa banda com a imagem do LCP —
			// o que passou a acontecer quando o slider abaixo da dobra voltou a ser renderizado
			// no servidor.
			loading: isFirst && preload ? 'eager' : 'lazy',
			deferSrc: !isFirst,
			layout: {
				desktop: desktopLayout,
				mobile: mobileLayout,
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
