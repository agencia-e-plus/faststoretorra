import type { CodePlayerProps } from './code-player.types';

export const CODE_PLAYER_MOCK: CodePlayerProps = {
	items: [
		{
			name: 'Smart banner',
			htmlId: 'smart-banner',
			type: 'js',
			active: true,
			content: '/custom-scripts/smart-banner.js',
		},
		{
			name: 'Konfidency',
			htmlId: 'konfidency',
			type: 'js',
			active: true,
			content: '//reviews.konfidency.com.br/lojastorra/loader.js',
		},
	],
};
