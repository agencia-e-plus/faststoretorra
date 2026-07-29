import { MatcherConfigSchema } from '../../../sdk/matcher';
import { SectionSchema } from '../../ui/Section';
import { BannerSliderSlideGaSchema } from '../banner-slider/banner-slider-schemas';
import type { CategoryListCategory, CategoryListGroup, CategoryListProps } from './category-list.types';

const CategoryListCategorySchema: SchemaObject<CategoryListCategory> = {
	type: 'object',
	title: 'Categoria',
	required: ['src', 'href'],
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
		href: {
			type: 'string',
			title: 'Link',
		},
		label: {
			type: 'string',
			title: 'Texto',
			description: 'Texto que aparece abaixo da imagem',
		},
		openInNewTab: {
			type: 'boolean',
			title: 'Abrir em nova aba',
			default: false,
		},
		gaEvent: BannerSliderSlideGaSchema,
	},
};

const CategoryListGroupSchema: SchemaObject<CategoryListGroup> = {
	type: 'object',
	title: 'Grupo de categorias',
	required: ['title', 'categories'],
	properties: {
		matcherConfig: MatcherConfigSchema,
		title: {
			type: 'string',
			title: 'Texto da seção',
		},
		categories: {
			type: 'array',
			title: 'Categorias',
			items: CategoryListCategorySchema,
		},
	},
};

export const CategoryListSchema: SchemaObject<CategoryListProps> = {
	type: 'object',
	title: 'Category List - Lojas Torra',
	description:
		'Carrossel de categorias com imagem e rótulo. Exibe o primeiro grupo que casa com matchers; oculto quando há filtro na URL (filter.).',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		groups: {
			type: 'array',
			title: 'Grupos',
			items: CategoryListGroupSchema,
		},
		interval: {
			type: 'number',
			title: 'Intervalo do autoplay (segundos)',
			description: '0 desliga o avanço automático.',
			default: 0,
		},
	},
};
