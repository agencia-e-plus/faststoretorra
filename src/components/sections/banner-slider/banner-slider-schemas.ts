import { SectionSchema } from '../../ui/Section';
import { bannerDimensionModes } from './banner-slider-dimension-presets';
import type { BannerSliderProps } from './BannerSlider';
import type { BannerSliderSlide, BannerSliderSlideGaEvent } from './banner-slider.types';
import { MatcherConfigSchema } from '../../../sdk/matcher';

export const BannerSliderSlideGaSchema: SchemaObject<BannerSliderSlideGaEvent> = {
	type: 'object',
	title: 'Evento Analytics (opcional)',
	properties: {
		promotionID: { type: 'string', title: 'promotion-id' },
		promotionName: { type: 'string', title: 'promotion-name' },
		locationID: { type: 'string', title: 'location-id' },
		creativeName: { type: 'string', title: 'creative-name' },
		creativeSlot: { type: 'string', title: 'creative-slot' },
	},
};

export const BannerSliderSlideSchema: SchemaObject<BannerSliderSlide> = {
	type: 'object',
	title: 'Slide',
	required: ['desktop', 'mobile', 'alt'],
	properties: {
		desktop: {
			type: 'string',
			title: 'Imagem desktop',
			widget: { 'ui:widget': 'media-gallery' },
		},
		mobile: {
			type: 'string',
			title: 'Imagem mobile',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
		href: {
			type: 'string',
			title: 'URL de destino (opcional)',
		},
		target: {
			type: 'boolean',
			title: 'Abrir em nova aba',
			default: false,
		},
		gaEvent: BannerSliderSlideGaSchema,
		matcherConfig: MatcherConfigSchema,
	},
};

export const BannerSliderSchema: SchemaObject<BannerSliderProps> = {
	type: 'object',
	title: 'Banner Slider - Lojas Torra',
	description: 'Carrossel full-width com imagens desktop/mobile, equivalente ao BannerSlider v2 da Deco.',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		mode: {
			type: 'string',
			title: 'Modo de dimensão',
			description: 'Define width/height declarados das imagens por breakpoint.',
			enum: [...bannerDimensionModes],
			default: '1920x550 | 570x650',
		},
		banners: {
			type: 'array',
			title: 'Slides',
			items: BannerSliderSlideSchema,
		},
		interval: {
			type: 'number',
			title: 'Autoplay (segundos)',
			description: '0 desliga o avanço automático.',
			default: 0,
		},
		infinite: {
			type: 'boolean',
			title: 'Slider infinito',
			default: false,
		},
		preload: {
			type: 'boolean',
			title: 'Priorizar primeiro slide (LCP)',
			default: false,
		},
	},
};
