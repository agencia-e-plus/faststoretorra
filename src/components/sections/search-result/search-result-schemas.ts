import { MatcherConfigSchema } from '../../../sdk/matcher';
import type { FilterSetup, FilterSetupConfig } from './filterSetup';
import { SEARCH_RESULT_MOCK } from './search-result.mock';

export const FilterSetupConfigSchema: SchemaObject<FilterSetupConfig> = {
	type: 'object',
	title: 'Regra por URL',
	description:
		'Sem matcherConfig = regra padrão (equivalente a /* na Deco). Com matcherConfig = override para URLs que casarem.',
	properties: {
		matcherConfig: MatcherConfigSchema,
		startOpen: {
			type: 'boolean',
			title: 'Abrir expandido',
			description: 'Facet aberto por padrão na sidebar/modal (paridade com isOpen na Deco).',
		},
		hide: {
			type: 'boolean',
			title: 'Ocultar filtro',
			description: 'Remove o facet da PLP (paridade com notRender na Deco).',
		},
	},
};

export const FilterSetupEntrySchema: SchemaObject<FilterSetup> = {
	type: 'object',
	title: 'Filtro',
	properties: {
		label: {
			type: 'string',
			title: 'Label do facet',
			description:
				'Deve coincidir com o label retornado pela busca VTEX (ex.: Categoria, Subcategoria, Preço). Define também a ordem na vitrine.',
		},
		configs: {
			type: 'array',
			title: 'Regras de visibilidade',
			items: FilterSetupConfigSchema,
		},
	},
};

export const filterSetupPropertySchema: SchemaObject<FilterSetup[]> = {
	type: 'array',
	title: 'Filtros (ordem e visibilidade)',
	default: SEARCH_RESULT_MOCK.filterSetup,
	description:
		'Lista ordenada de facets da PLP: posição na sidebar e regras para ocultar ou abrir expandido por URL (paridade filterSetup Deco).',
	items: FilterSetupEntrySchema,
};
