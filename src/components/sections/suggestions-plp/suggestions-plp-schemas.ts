import { MatcherConfigSchema } from '../../../sdk/matcher';
import { SectionSchema } from '../../ui/Section';
import { SUGGESTIONS_PLP_MOCK } from './suggestions-plp.mock';
import type { SuggestionsPLPGroup, SuggestionsPLPItem, SuggestionsPLPProps } from './suggestions-plp.types';

const SuggestionsPLPItemSchema: SchemaObject<SuggestionsPLPItem> = {
	type: 'object',
	title: 'Sugestão',
	properties: {
		title: {
			type: 'string',
			title: 'Texto',
		},
		href: {
			type: 'string',
			title: 'Link para redirecionamento',
		},
	},
};

const SuggestionsPLPGroupSchema: SchemaObject<SuggestionsPLPGroup> = {
	type: 'object',
	title: 'Grupo de sugestões',
	properties: {
		label: {
			type: 'string',
			title: 'Nome do grupo (referência)',
		},
		matcherConfig: MatcherConfigSchema,
		suggestions: {
			type: 'array',
			title: 'Sugestões',
			description: 'Lista de sugestões de compras que aparecem ao fim dos produtos.',
			items: SuggestionsPLPItemSchema,
		},
	},
};

export const SuggestionsPLPSchema: SchemaObject<SuggestionsPLPProps> = {
	type: 'object',
	title: 'Suggestions PLP - Lojas Torra',
	default: SUGGESTIONS_PLP_MOCK,
	description:
		'Sugestões de busca no fim da PLP: exibe links do primeiro grupo cujos matchers (URL, data etc.) casam com a página atual.',
	properties: {
		sectionProps: SectionSchema,
		groups: {
			type: 'array',
			title: 'Grupos',
			items: SuggestionsPLPGroupSchema,
		},
	},
};
