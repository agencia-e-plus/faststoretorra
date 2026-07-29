import { MatcherConfigSchema } from '../../../sdk/matcher';
import { SectionSchema } from '../../ui/Section';
import type { DescriptionSEOPLPEntry, DescriptionSEOPLPProps } from './description-seo-plp.types';

const DescriptionSEOPLPEntrySchema: SchemaObject<DescriptionSEOPLPEntry> = {
	type: 'object',
	title: 'Descrição SEO (PLP)',
	properties: {
		matcherConfig: MatcherConfigSchema,
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};

export const DescriptionSEOPLPSchema: SchemaObject<DescriptionSEOPLPProps> = {
	type: 'object',
	title: 'Description SEO PLP - Lojas Torra',
	description:
		'Descrição expandível para SEO em PLP: exibe a primeira entrada da lista cujos matchers (URL, data etc.) casam com o contexto atual.',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		descriptionsSEOPLPs: {
			type: 'array',
			title: 'Descrições para SEO',
			items: DescriptionSEOPLPEntrySchema,
		},
	},
};
