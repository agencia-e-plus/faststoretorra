const VTEXID_AUTH_REDIRECT = '/api/vtexid/pub/authentication/redirect';

export interface IframeTopNavigationInput {
	iframePath: string;
	iframeHref?: string | null;
	parentHref: string;
}

function normalizePathname(pathname: string): string {
	if (pathname.length > 1 && pathname.endsWith('/')) {
		return pathname.slice(0, -1);
	}
	return pathname || '/';
}

function parseUrl(value: string, base?: string): URL | null {
	try {
		return base ? new URL(value, base) : new URL(value);
	} catch {
		return null;
	}
}

/**
 * Depois do login, o app VTEX troca a URL do iframe (`window.location`), não a da
 * página pai. A página `/entrar?returnUrl=…` precisa acompanhar esse destino.
 * Retorna `null` quando a navegação deve continuar só dentro do iframe.
 */
export function resolveIframeTopNavigation({
	iframePath,
	iframeHref,
	parentHref,
}: IframeTopNavigationInput): string | null {
	if (iframePath === '/') {
		return '/';
	}

	const parent = parseUrl(parentHref);
	if (!parent) {
		return null;
	}

	if (iframePath.includes('checkout')) {
		if (iframePath.startsWith('http')) {
			return iframePath;
		}
		return new URL(iframePath, parent.origin).href;
	}

	const rawReturn = parent.searchParams.get('returnUrl');
	if (!rawReturn) {
		return null;
	}

	const returnUrl = parseUrl(rawReturn, parent.origin);
	if (!returnUrl || returnUrl.origin !== parent.origin) {
		return null;
	}
	if (normalizePathname(returnUrl.pathname) === normalizePathname(parent.pathname)) {
		return null;
	}

	const iframeUrl = iframeHref ? parseUrl(iframeHref) : null;

	if (
		iframeUrl &&
		iframeUrl.origin === parent.origin &&
		normalizePathname(iframeUrl.pathname) === VTEXID_AUTH_REDIRECT
	) {
		const redirectTarget = iframeUrl.searchParams.get('returnUrl');
		if (redirectTarget) {
			const target = parseUrl(redirectTarget, parent.origin);
			if (!target || target.origin !== parent.origin) {
				return null;
			}
		}
		return iframeUrl.href;
	}

	const landedPath = normalizePathname(
		iframePath.startsWith('http') ? (parseUrl(iframePath)?.pathname ?? iframePath) : iframePath,
	);
	const returnPath = normalizePathname(returnUrl.pathname);
	if (landedPath !== returnPath) {
		return null;
	}

	if (
		iframeUrl &&
		iframeUrl.origin === parent.origin &&
		normalizePathname(iframeUrl.pathname) === returnPath
	) {
		return iframeUrl.href;
	}

	return returnUrl.href;
}
