/** Destino pós-login no mesmo host. URL externa ou a própria /entrar voltam para a home. */
export function safeReturnPath(returnUrl: string | null, origin: string): string {
	if (!returnUrl) {
		return '/';
	}

	try {
		const url = new URL(returnUrl, origin);
		if (url.origin !== origin) {
			return '/';
		}
		if (url.pathname === '/entrar') {
			return '/';
		}
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return '/';
	}
}

/** Página atual quando o login abre fora de /entrar. /entrar sem returnUrl volta para a home. */
export function loginReturnPath(pageHref: string): string {
	const page = new URL(pageHref);
	const requested = page.searchParams.get('returnUrl');
	if (requested) {
		return safeReturnPath(requested, page.origin);
	}
	if (page.pathname === '/entrar') {
		return '/';
	}
	return `${page.pathname}${page.search}${page.hash}`;
}
