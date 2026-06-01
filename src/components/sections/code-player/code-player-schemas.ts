import { MatcherConfigSchema } from '../../../sdk/matcher';
import { CODE_PLAYER_MOCK } from './code-player.mock';
import type { CodePlayerItem, CodePlayerProps } from './code-player.types';

const CodePlayerItemSchema: SchemaObject<CodePlayerItem> = {
	type: 'object',
	title: 'Snippet de código',
	properties: {
		name: {
			type: 'string',
			title: 'Nome (identificação)',
			description: 'Rótulo interno no CMS.',
		},
		htmlId: {
			type: 'string',
			title: 'ID HTML',
			description: 'Atributo id do elemento injetado (<style> ou <script>). Se vazio, deriva do nome.',
		},
		matcherConfig: MatcherConfigSchema,
		type: {
			type: 'string',
			title: 'Tipo',
			enum: ['css', 'js'],
			default: 'js',
		},
		src: {
			type: 'string',
			title: 'URL (src)',
			description:
				'Link do arquivo .css ou .js (caminho relativo, absoluto ou protocol-relative). Quando preenchido, substitui o conteúdo inline.',
		},
		content: {
			type: 'string',
			title: 'Conteúdo',
			description:
				'CSS ou JavaScript inline. Usado apenas se URL estiver vazia. TypeScript e SASS/SCSS devem ser colados já compilados.',
		},
		active: {
			type: 'boolean',
			title: 'Ativo',
			default: true,
		},
		delay: {
			type: 'number',
			title: 'Atraso de execução (ms)',
			description: 'Apenas para JavaScript. Tempo até o script ser injetado após o match.',
			default: 0,
		},
	},
};

export const CodePlayerSchema: SchemaObject<CodePlayerProps> = {
	type: 'object',
	title: 'Code Player - Lojas Torra',
	default: CODE_PLAYER_MOCK,
	description:
		'Injeta CSS e JavaScript condicionais por matchers (URL, data, produto, etc.). Snippets inativos ou sem match não são aplicados.',
	properties: {
		items: {
			type: 'array',
			title: 'Snippets',
			items: CodePlayerItemSchema,
		},
	},
};
