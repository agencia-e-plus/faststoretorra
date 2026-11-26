/**
 * #31507 / AJ-04 — breadcrumb URLs must not end with `/`
 * (HTML href + JSON-LD BreadcrumbList.item). Keep root `/` as-is.
 */
export const stripBreadcrumbTrailingSlash = (url: string | null | undefined): string => {
	if (url == null || url === '') return url ?? '';
	if (url === '/') return '/';
	return url.replace(/\/+$/, '');
};
