const STORE_ORIGIN = 'https://www.lojastorra.com.br';
const LOGIN_PATHS = new Set(['/api/io/login', '/login']);

function pathnameOf(src: string): string | null {
	try {
		return new URL(src, STORE_ORIGIN).pathname;
	} catch {
		return null;
	}
}

/** Iframe do app de login. Sempre vira o formulário da torratorra. */
export function isTorraLoginSrc(src: string): boolean {
	const pathname = pathnameOf(src);
	return pathname !== null && LOGIN_PATHS.has(pathname);
}

function isAccountPath(pathname: string): boolean {
	return (
		pathname === '/account' ||
		pathname.startsWith('/account/') ||
		pathname === '/api/io/account' ||
		pathname.startsWith('/api/io/account/')
	);
}

/** Minha conta e pedidos. Sem sessão, o iframe antigo mostra o login da VTEX. */
export function isAccountSrc(src: string): boolean {
	const pathname = pathnameOf(src);
	return pathname !== null && isAccountPath(pathname);
}

/**
 * `/account` no dev server cai no 404 do FastStore. O app de conta responde em `/api/io/account`.
 */
export function storeAccountSrc(src: string): string {
	try {
		const url = new URL(src, STORE_ORIGIN);
		if (url.pathname === '/account' || url.pathname.startsWith('/account/')) {
			url.pathname = `/api/io${url.pathname}`;
		}
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return src;
	}
}
