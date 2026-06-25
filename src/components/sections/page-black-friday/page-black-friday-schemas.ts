import { SectionSchema } from '../../ui/Section';
import { PAGE_BLACK_FRIDAY_MOCK } from './page-black-friday.mock';
import type {
	PageBlackFridayAppImage,
	PageBlackFridayCategorySlide,
	PageBlackFridayFaqItem,
	PageBlackFridayProps,
} from './page-black-friday.types';

const PageBlackFridayCategorySlideSchema: SchemaObject<PageBlackFridayCategorySlide> = {
	type: 'object',
	title: 'Categoria',
	required: ['href', 'imageSrc', 'imageAlt', 'title', 'description'],
	properties: {
		href: {
			type: 'string',
			title: 'Link',
		},
		imageSrc: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		imageAlt: {
			type: 'string',
			title: 'Texto alternativo',
		},
		title: {
			type: 'string',
			title: 'Título',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};

const PageBlackFridayFaqItemSchema: SchemaObject<PageBlackFridayFaqItem> = {
	type: 'object',
	title: 'Pergunta',
	required: ['question', 'answer'],
	properties: {
		question: {
			type: 'string',
			title: 'Pergunta',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		answer: {
			type: 'string',
			title: 'Resposta',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};

const PageBlackFridayAppImageSchema: SchemaObject<PageBlackFridayAppImage> = {
	type: 'object',
	title: 'Imagem do app',
	required: ['src', 'width', 'height', 'alt'],
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		width: {
			type: 'number',
			title: 'Largura (px)',
		},
		height: {
			type: 'number',
			title: 'Altura (px)',
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
	},
};

export const PageBlackFridaySchema: SchemaObject<PageBlackFridayProps> = {
	type: 'object',
	title: 'Page Black Friday - Lojas Torra',
	default: PAGE_BLACK_FRIDAY_MOCK,
	properties: {
		sectionProps: SectionSchema,
		categoriesTitle: {
			type: 'string',
			title: 'Título das categorias',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		categoriesDescription: {
			type: 'string',
			title: 'Descrição das categorias',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		categorySlides: {
			type: 'array',
			title: 'Slides de categorias',
			items: PageBlackFridayCategorySlideSchema,
		},
		sliderInterval: {
			type: 'number',
			title: 'Intervalo do carrossel (ms)',
		},
		appTitle: {
			type: 'string',
			title: 'Título da seção do app',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		appImage: PageBlackFridayAppImageSchema,
		appStoreUrl: {
			type: 'string',
			title: 'URL das lojas de apps',
		},
		faqTitle: {
			type: 'string',
			title: 'Título do FAQ',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		faqItems: {
			type: 'array',
			title: 'Perguntas frequentes',
			items: PageBlackFridayFaqItemSchema,
		},
		contactTitle: {
			type: 'string',
			title: 'Título do contato',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		contactContent: {
			type: 'string',
			title: 'Conteúdo do contato',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		contactBackgroundImage: {
			type: 'string',
			title: 'Imagem de fundo do rodapé',
			widget: { 'ui:widget': 'media-gallery' },
		},
		companyInfo: {
			type: 'string',
			title: 'Informações da empresa',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		socialLinks: {
			type: 'string',
			title: 'Links de redes sociais',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};
