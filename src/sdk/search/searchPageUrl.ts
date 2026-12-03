import { sdkPageToUrlPageParam } from './pageParam';

/** SDK usa `page` 0-based; a URL pública segue VTEX (1-based). Primeira página omite `page`. */

export const commitSearchLocationUrl = (url: URL) => {
	const newUrl = `${url.pathname}${url.search}`;

	window.history.replaceState(
		{
			...window.history.state,
			as: newUrl,
			url: newUrl,
		},
		'',
		newUrl,
	);
};

/** Converte `page` 0-based (serialização do SDK) para 1-based na URL pública. */
export const normalizeSdkPageParamToPublicUrl = (url: URL) => {
	if (!url.searchParams.has('page')) return;
	const sdkPage = Number(url.searchParams.get('page'));
	const safeSdkPage = Number.isFinite(sdkPage) ? sdkPage : 0;
	const urlPage = sdkPageToUrlPageParam(safeSdkPage);
	if (urlPage == null) url.searchParams.delete('page');
	else url.searchParams.set('page', urlPage);
};

export const getSearchPageHref = (asPath: string, sdkPage: number): string => {
	const url = new URL(asPath, 'http://localhost');
	const urlPage = sdkPageToUrlPageParam(sdkPage);

	if (urlPage == null) url.searchParams.delete('page');
	else url.searchParams.set('page', urlPage);

	return `${url.pathname}${url.search}`;
};

export const applySearchPageToLocation = (
	sdkPage: number,
	applySearchState: (url: URL) => void = commitSearchLocationUrl,
	locationHref = typeof window === 'undefined' ? undefined : window.location.href,
) => {
	if (!locationHref) return;

	const url = new URL(locationHref);
	// Só page/sort/q na URL de paginação — não reespalhar facets/category do SDK (#31508).
	const sort = url.searchParams.get('sort');
	const q = url.searchParams.get('q');
	url.search = '';
	if (q) url.searchParams.set('q', q);
	if (sort) url.searchParams.set('sort', sort);
	// Grava o índice **0-based** do SDK. Quem publica a URL (1-based VTEX) é
	// `normalizeSdkPageParamToPublicUrl` dentro de `applySearchState`. Se converter
	// aqui E lá, o "Ver mais" pula uma página (?page=3 com conteúdo da 2) — #31508.
	if (!Number.isFinite(sdkPage) || sdkPage <= 0) url.searchParams.delete('page');
	else url.searchParams.set('page', String(sdkPage));

	applySearchState(url);
};
