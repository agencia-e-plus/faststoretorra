import { SectionSchema } from '../../ui/Section';
import { bannerDimensionModes } from '../banner-slider/banner-slider-dimension-presets';
import { BannerSliderSlideSchema } from '../banner-slider/banner-slider-schemas';
import { MatcherConfigSchema } from '../../../sdk/matcher';
import type { CampaignCarouselPLPGroup, CampaignCarouselPLPProps } from './campaign-carousel-plp.types';

const CampaignCarouselPLPGroupSchema: SchemaObject<CampaignCarouselPLPGroup> = {
	type: 'object',
	title: 'Grupo de banners',
	properties: {
		label: {
			type: 'string',
			title: 'Nome do grupo (referência)',
		},
		matcherConfig: MatcherConfigSchema,
		images: {
			type: 'array',
			title: 'Imagens',
			items: BannerSliderSlideSchema,
		},
		preload: {
			type: 'boolean',
			title: 'Priorizar primeiro slide (LCP)',
			description: 'Marque quando este banner for a maior imagem visível para otimização.',
			default: false,
		},
		interval: {
			type: 'number',
			title: 'Autoplay (segundos)',
			description: '0 desliga o avanço automático.',
			default: 5,
		},
	},
};

export const CampaignCarouselPLPSchema: SchemaObject<CampaignCarouselPLPProps> = {
	type: 'object',
	title: 'Campaign Carousel PLP - Lojas Torra',
	description:
		'Carrossel de campanha para PLP: primeiro grupo que casa com matchers, oculto quando há filtro na URL (filter.).',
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
			default: '1920x350 | 570x650',
		},
		groups: {
			type: 'array',
			title: 'Grupos de banners',
			items: CampaignCarouselPLPGroupSchema,
		},
	},
};
