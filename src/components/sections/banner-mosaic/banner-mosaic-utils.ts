import { twMerge } from 'tailwind-merge';

import type { BannerMosaicSlide, BannerMosaicSliderOptions } from './BannerMosaic';
import type { BannerMosaicTitleOptions } from './BannerMosaicTitle';
import { bannerMosaicDimensionPresets, type BannerMosaicDimensionMode } from './banner-mosaic-dimension-presets';

type MosaicDevice = 'mobile' | 'tablet' | 'desktop';

const DEVICE_ORDER: Record<MosaicDevice, MosaicDevice[]> = {
	mobile: ['mobile', 'tablet', 'desktop'],
	tablet: ['tablet', 'desktop'],
	desktop: ['desktop'],
};

type WidthConfig = { device: MosaicDevice; quantity: number; gap: number };

export function getMatchingWidths(device: MosaicDevice, configArray: WidthConfig[]) {
	const widths = configArray.map(({ quantity, device: rowDevice, gap = 0 }) => ({
		device: rowDevice,
		width: `calc((100% - ${Math.ceil(quantity) - 1}*${gap}px) / ${quantity})`,
	}));

	const allowed = DEVICE_ORDER[device];
	return widths.filter((w) => allowed.includes(w.device));
}

export function mosaicViewportKind(width: number): MosaicDevice {
	if (width < 768) return 'mobile';
	if (width < 1024) return 'tablet';
	return 'desktop';
}

export function getItemsQuantityForViewport(
	kind: MosaicDevice,
	options?: BannerMosaicSliderOptions['itemsPerDevice'],
): number {
	if (kind === 'mobile') return options?.mobile ?? 2;
	if (kind === 'tablet') return options?.tablet ?? 3;
	return options?.desktop ?? 4;
}

export function getImageHeight(
	mode: BannerMosaicDimensionMode,
	isMobileLayout: boolean,
	containerMaxWidth: number,
	containerPaddingX: number,
	sliderGap: number,
	quantity: number,
	breathing?: boolean,
): number {
	const effectivePaddingX = (isMobileLayout && breathing ? 16 : containerPaddingX) || 0;
	const containerInnerWidth = containerMaxWidth - effectivePaddingX * 2;
	const itemWidthPx =
		quantity > 0 ? (containerInnerWidth - (quantity - 1) * sliderGap) / quantity : containerInnerWidth;
	const preset = bannerMosaicDimensionPresets[mode][isMobileLayout ? 'mobile' : 'desktop'];
	const aspectRatio = preset.height / preset.width;
	return Math.round(itemWidthPx * aspectRatio);
}

export function getAspectRatio(mode: BannerMosaicDimensionMode, isMobileLayout: boolean): number {
	const preset = bannerMosaicDimensionPresets[mode][isMobileLayout ? 'mobile' : 'desktop'];
	return preset.height / preset.width;
}

export function computeMobileHeightExpression(
	paddingX: number,
	quantity: number,
	sliderGap: number,
	aspectRatio: number,
): string {
	return `calc(((100vw - ${paddingX * 2}px) - ${(quantity - 1) * sliderGap}px) / ${quantity} * ${aspectRatio})`;
}

export function computeContainerPaddingX(
	isMobileLayout: boolean,
	arrowType?: BannerMosaicSliderOptions['arrowControl'] extends infer A
		? A extends { type?: infer T }
			? T
			: never
		: never,
) {
	if (!isMobileLayout && arrowType === 'v3') return 34;
	return 0;
}

export function computeSliderWidth(
	device: MosaicDevice,
	itemsPerDevice: BannerMosaicSliderOptions['itemsPerDevice'],
	sliderGap: number,
): string {
	const matched = getMatchingWidths(device, [
		{ device: 'mobile', quantity: itemsPerDevice?.mobile ?? 2, gap: sliderGap },
		{ device: 'tablet', quantity: itemsPerDevice?.tablet ?? 3, gap: sliderGap },
		{ device: 'desktop', quantity: itemsPerDevice?.desktop ?? 4, gap: sliderGap },
	]);
	return matched[0]?.width ?? '100%';
}

export function generateClassNamesForTitle(isMobileLayout: boolean, titleOptions: BannerMosaicTitleOptions) {
	const { mobile, desktop } = titleOptions ?? {};

	const mobileClass = twMerge(
		'z-10 bg-white px-2 font-lato font-extrabold text-neutral-0',
		mobile?.center ? 'mx-auto text-start px-2' : 'pr-2 text-center',
		mobile?.size === 'Pequeno' && 'text-sm',
		mobile?.size === 'Médio' && 'text-base',
		mobile?.size === 'Grande' && 'text-2xl',
		mobile?.uppercase && 'uppercase',
	);
	const desktopClass = twMerge(
		'z-10 bg-white font-lato font-extrabold text-neutral-0',
		desktop?.center ? 'mx-auto text-start px-2' : 'pr-2 text-center',
		desktop?.size === 'Pequeno' && 'text-sm',
		desktop?.size === 'Médio' && 'text-base',
		desktop?.size === 'Grande' && 'text-2xl',
		desktop?.uppercase && 'uppercase',
	);

	return isMobileLayout ? mobileClass : desktopClass;
}

export function buildTitleOptions(isMobileLayout: boolean, title?: BannerMosaicTitleOptions) {
	return {
		title: title?.title,
		classNames: title && generateClassNamesForTitle(isMobileLayout, title),
		line: isMobileLayout ? title?.mobile?.line : title?.desktop?.line,
	};
}

export type ResolvedMosaicSlide = BannerMosaicSlide & {
	layout: {
		desktop: { width: number; height: number };
		mobile: { width: number; height: number };
	};
	fetchPriority: 'high' | 'low';
	loading: 'eager' | 'lazy';
};

const DEFAULT_SLIDE_ACCESSIBLE_NAME = 'Banner';

function labelFromHref(href: string) {
	const path = href.split(/[?#]/)[0] ?? '';
	const lastSegment = path.split('/').filter(Boolean).pop();
	if (!lastSegment) return '';

	let decoded = lastSegment;
	try {
		decoded = decodeURIComponent(lastSegment);
	} catch {
		// keep the raw segment when it is not a valid percent-encoded string
	}

	return decoded
		.replace(/\.[a-z0-9]+$/i, '')
		.replace(/[-_+]+/g, ' ')
		.trim()
		.split(/\s+/)
		.map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
		.join(' ');
}

/**
 * Every mosaic slide must expose a discernible name, otherwise assistive technology
 * announces the link/banner as unlabelled. CMS content often ships without `alt`,
 * so we fall back to the slide texts and finally to the destination path.
 */
export function resolveSlideAccessibleName(slide: {
	alt?: string;
	title?: string;
	description?: string;
	href?: string;
}): string {
	const candidates = [slide.alt, slide.title, slide.description, slide.href ? labelFromHref(slide.href) : ''];
	const name = candidates.find((candidate) => candidate?.trim());

	return name?.trim() ?? DEFAULT_SLIDE_ACCESSIBLE_NAME;
}

export function resolveMosaicSlides(
	mode: BannerMosaicDimensionMode,
	banners: BannerMosaicSlide[],
	preload: boolean | undefined,
): ResolvedMosaicSlide[] {
	const preset = bannerMosaicDimensionPresets[mode];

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

export function buildRuntimeSliderLayout(
	isMobileLayout: boolean,
	slider: BannerMosaicSliderOptions,
	params: {
		containerMaxWidth: number | string;
		containerPaddingX: number;
		sliderWidth: string;
		sliderGap: number;
		imageHeight: string | number;
	},
) {
	return {
		interval: slider.interval,
		infinite: slider.infinite,
		arrowControl: {
			...slider.arrowControl,
			hideControls: {
				mobile: isMobileLayout && slider.arrowControl?.hideControls?.mobile,
				desktop: !isMobileLayout && slider.arrowControl?.hideControls?.desktop,
			},
		},
		dotsControl: {
			...slider.dotsControl,
			hideControls: {
				mobile: isMobileLayout && slider.dotsControl?.hideControls?.mobile,
				desktop: !isMobileLayout && slider.dotsControl?.hideControls?.desktop,
			},
		},
		layout: {
			containerMaxWidth: isMobileLayout ? '100%' : params.containerMaxWidth,
			brightness: slider.brightness,
			sliderWidth: params.sliderWidth,
			sliderGap: params.sliderGap,
			containerPaddingX: isMobileLayout && slider.breathing ? 16 : params.containerPaddingX,
			zoom: !isMobileLayout && slider.zoom,
			showAllButton: slider.showAllButton,
			center: !isMobileLayout && slider.center,
			imageHeight: params.imageHeight,
		},
	};
}
