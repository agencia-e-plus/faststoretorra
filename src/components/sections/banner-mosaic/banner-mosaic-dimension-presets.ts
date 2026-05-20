export const bannerMosaicDimensionModes = [
	'293x394 | 367x493',
	'250x350 | 182x255',
	'285x125 | 350x150',
	'150x205 | 160x215',
	'400x280 | 400x280',
	'140x189 | 140x189',
] as const;

export type BannerMosaicDimensionMode = (typeof bannerMosaicDimensionModes)[number];

export const bannerMosaicDimensionPresets: Record<
	BannerMosaicDimensionMode,
	{ desktop: { width: number; height: number }; mobile: { width: number; height: number } }
> = {
	'293x394 | 367x493': {
		desktop: { width: 293, height: 394 },
		mobile: { width: 367, height: 493 },
	},
	'250x350 | 182x255': {
		desktop: { width: 250, height: 350 },
		mobile: { width: 182, height: 255 },
	},
	'285x125 | 350x150': {
		desktop: { width: 285, height: 125 },
		mobile: { width: 350, height: 150 },
	},
	'150x205 | 160x215': {
		desktop: { width: 150, height: 205 },
		mobile: { width: 160, height: 215 },
	},
	'400x280 | 400x280': {
		desktop: { width: 400, height: 280 },
		mobile: { width: 400, height: 280 },
	},
	'140x189 | 140x189': {
		desktop: { width: 140, height: 189 },
		mobile: { width: 140, height: 189 },
	},
};
