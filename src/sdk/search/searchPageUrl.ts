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
	const urlPage = sdkPageToUrlPageParam(sdkPage);

	if (urlPage == null) url.searchParams.delete('page');
	else url.searchParams.set('page', urlPage);

	applySearchState(url);
};
