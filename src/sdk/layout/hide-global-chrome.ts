/**
 * Helpers for hiding store Header/Footer on paths configured in the CMS
 * (`hideOnPaths` on Header / Footer section props).
 */

export type HideOnPathInput = string | { path?: string } | null | undefined;

/** Normalize CMS `hideOnPaths` (string[] or `{ path }[]`) into absolute pathnames. */
export function normalizeHideOnPaths(hideOnPaths?: HideOnPathInput[] | null): string[] {
	if (!hideOnPaths?.length) return [];
	const out: string[] = [];
	for (const item of hideOnPaths) {
		const raw = typeof item === 'string' ? item : item?.path;
		if (!raw) continue;
		const path = raw.trim().split(/[?#]/)[0];
		if (!path) continue;
		out.push(path.startsWith('/') ? path : `/${path}`);
	}
	return out;
}

export function shouldHideGlobalChrome(pathname: string, hideOnPaths: string[]): boolean {
	if (!pathname || !hideOnPaths.length) return false;
	const path = pathname.split(/[?#]/)[0];
	return hideOnPaths.includes(path);
}
