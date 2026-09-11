export const dimensionPresets = {
	'1920x550 | 570x650': {
		desktop: { width: 1920, height: 550 },
		mobile: { width: 570, height: 650 },
	},
	'1920x350 | 570x650': {
		desktop: { width: 1920, height: 350 },
		mobile: { width: 570, height: 650 },
	},
	'1920x350 | 720x750': {
		desktop: { width: 1920, height: 350 },
		mobile: { width: 720, height: 750 },
	},
} as const;

export type BannerSliderDimensionMode = keyof typeof dimensionPresets;

export const bannerDimensionModes = [
	'1920x550 | 570x650',
	'1920x350 | 570x650',
	'1920x350 | 720x750',
] as BannerSliderDimensionMode[];

/** Reserva a caixa do hero no primeiro paint (breakpoint `md` = 768px, igual ao `<source>`). */
export const bannerSliderAspectRatioClass: Record<BannerSliderDimensionMode, string> = {
	'1920x550 | 570x650': 'aspect-[570/650] md:aspect-[1920/550]',
	'1920x350 | 570x650': 'aspect-[570/650] md:aspect-[1920/350]',
	'1920x350 | 720x750': 'aspect-[720/750] md:aspect-[1920/350]',
};
