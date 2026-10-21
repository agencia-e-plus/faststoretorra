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

/** Minha conta e pedidos. Sem sessão, o iframe antigo mostra o login da VTEX. */
export function isAccountSrc(src: string): boolean {
	const pathname = pathnameOf(src);
	return pathname === '/account' || pathname?.startsWith('/account/') === true;
}
