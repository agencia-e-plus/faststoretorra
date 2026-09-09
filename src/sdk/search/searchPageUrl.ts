/** FastStore usa `page` 0-indexed na query. Página 0 omite o param (URL limpa). */

export const getSearchPageHref = (asPath: string, page: number): string => {
	const url = new URL(asPath, 'http://localhost');

	if (page <= 0) {
		url.searchParams.delete('page');
	} else {
		url.searchParams.set('page', String(page));
	}

	return `${url.pathname}${url.search}`;
};

export const applySearchPageToLocation = (
	page: number,
	applySearchState: (url: URL) => void,
	locationHref = typeof window === 'undefined' ? undefined : window.location.href,
) => {
	if (!locationHref) return;

	const url = new URL(locationHref);

	if (page <= 0) {
		url.searchParams.delete('page');
	} else {
		url.searchParams.set('page', String(page));
	}

	applySearchState(url);
};
