/**
 * Paginação na query: links legados VTEX/catalog usam `page` **1-based** (page=1 = primeira página).
 * O `@faststore/sdk` usa `page` **0-based** internamente.
 */

/** Converte o param `page` da URL (1-based) para índice de página do SDK (0-based). */
export const urlPageParamToSdkPage = (raw: string | null): number => {
	if (raw == null || raw === '') return 0;
	const parsed = Number(raw);
	if (!Number.isFinite(parsed) || parsed <= 0) return 0;
	return parsed - 1;
};

/** Converte índice SDK (0-based) para valor do param `page` na URL (1-based). `null` = omitir na URL. */
export const sdkPageToUrlPageParam = (sdkPage: number): string | null => {
	if (!Number.isFinite(sdkPage) || sdkPage <= 0) return null;
	return String(sdkPage + 1);
};

/** Reescreve `page` na URL para o formato 0-based esperado pelo `parseSearchState`. */
export const applyOneBasedUrlPageToSdkSearchParams = (url: URL): void => {
	const sdkPage = urlPageParamToSdkPage(url.searchParams.get('page'));
	if (sdkPage <= 0) url.searchParams.delete('page');
	else url.searchParams.set('page', String(sdkPage));
};
