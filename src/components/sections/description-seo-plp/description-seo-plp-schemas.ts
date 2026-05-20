import { MatcherConfigSchema } from '../../../sdk/matcher';
import { SectionSchema } from '../../ui/Section';
// import { DESCRIPTION_SEO_PLP_MOCK } from './description-seo-plp.mock';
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
	// default: DESCRIPTION_SEO_PLP_MOCK,
	description:
		'Descrição expandível para SEO em PLP: exibe a primeira entrada da lista cujos matchers (URL, data etc.) casam com o contexto atual.',
	properties: {
		sectionProps: SectionSchema,
		descriptionsSEOPLPs: {
			type: 'array',
			title: 'Descrições para SEO',
			items: DescriptionSEOPLPEntrySchema,
		},
	},
};
