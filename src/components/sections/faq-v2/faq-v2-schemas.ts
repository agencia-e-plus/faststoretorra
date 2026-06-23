import { MatcherConfigSchema } from '../../../sdk/matcher';
import { SectionSchema } from '../../ui/Section';
import { FAQ_V2_MOCK } from './faq-v2.mock';
import type { FAQV2Entry, FAQV2Props, FAQV2Question } from './faq-v2.types';

const FAQV2QuestionSchema: SchemaObject<FAQV2Question> = {
	type: 'object',
	title: 'Pergunta',
	required: ['question', 'answer'],
	properties: {
		question: {
			type: 'string',
			title: 'Pergunta',
		},
		answer: {
			type: 'string',
			title: 'Resposta',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};

const FAQV2EntrySchema: SchemaObject<FAQV2Entry> = {
	type: 'object',
	title: 'FAQ por URL',
	required: ['questions'],
	properties: {
		matcherConfig: MatcherConfigSchema,
		title: {
			type: 'string',
			title: 'Título',
		},
		description: {
			type: 'string',
			title: 'Descrição',
		},
		questions: {
			type: 'array',
			title: 'Perguntas',
			items: FAQV2QuestionSchema,
		},
	},
};

export const FAQV2Schema: SchemaObject<FAQV2Props> = {
	type: 'object',
	title: 'FAQ V2 - Lojas Torra',
	default: FAQ_V2_MOCK,
	description:
		'Lista de FAQs condicionais por matchers (URL, data etc.). Exibe todos os grupos que casam com a página atual.',
	properties: {
		sectionProps: SectionSchema,
		faqList: {
			type: 'array',
			title: 'Lista de FAQs',
			description:
				'Cadastre diferentes FAQs para serem exibidas em diferentes páginas. Use matcherConfig para definir em quais URLs cada FAQ será exibida.',
			items: FAQV2EntrySchema,
		},
	},
};
