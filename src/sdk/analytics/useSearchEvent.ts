import { useEffect } from 'react';

import { sendSearchEvent } from './events';
import { onceInScope } from './scope';

export const SEARCH_RESULTS_LIST = { id: 'search_results', name: 'Resultados de busca' } as const;

/** Termo da busca full-text (`/s?q=`) ou `null` fora da página de busca. */
export function getSearchTermFromPath(asPath: string): string | null {
	const url = new URL(asPath, 'https://localhost');
	if (!/^\/s\/?$/.test(url.pathname)) return null;

	return (url.searchParams.get('q') ?? '').trim();
}

/**
 * GA4 `search` na página de resultados — uma vez por termo por página. Disparar no submit do
 * header perderia o evento (o form faz navegação GET nativa); sugestões também caem em `/s`.
 * Facets, ordenação e paginação não redisparam.
 */
export function useSearchEvent(term: string | null | undefined) {
	useEffect(() => {
		const searchTerm = term?.trim();
		if (!searchTerm) return;
		if (!onceInScope(`search|${searchTerm.toLowerCase()}`)) return;

		sendSearchEvent(searchTerm);
	}, [term]);
}
