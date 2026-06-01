import type { CodePlayerProps } from './code-player.types';

export const CODE_PLAYER_MOCK: CodePlayerProps = {
	items: [
		{
			name: 'exemplo-css-home',
			type: 'css',
			active: true,
			matcherConfig: {
				matchers: [{ matcherType: 'url', urlRegex: '^/$' }],
			},
			content: '/* Exemplo: estilo condicional na home */',
		},
	],
};
