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
