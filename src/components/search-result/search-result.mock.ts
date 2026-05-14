import type { SearchResultProps } from './SearchResult';

/** Defaults da seção PLP / busca (paridade com `Result` em lojastorra-2 `components/search/SearchResult.tsx`). */
export const SEARCH_RESULT_MOCK: SearchResultProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	seals: [
		{
			position: 'top-left',
			label: 'Exemplo',
			showInShelf: true,
			showInPDP: true,
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-01T03:00:00.000Z',
						end: '2026-08-10T03:00:00.000Z',
					},
					{
						matcherType: 'cluster',
						id: '5608',
					},
				],
			},
		},
	],
	timers: [
		{
			start: '2026-04-01T03:00:00.000Z',
			end: '2026-08-10T03:00:00.000Z',
			showInShelf: true,
			showInPDP: true,
			layout: {
				textColor: '#1A9C6D',
				bgColor: '#ff0000',
			},
			matcherConfig: {
				matchers: [
					{
						matcherType: 'date',
						start: '2026-04-01T03:00:00.000Z',
						end: '2026-08-10T03:00:00.000Z',
					},
				],
			},
		},
	],
	showMosaicoMobile: false,
	showInfiniteScroll: false,
};
