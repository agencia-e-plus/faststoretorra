const LOGIN_PATH = '/api/io/login';

/** A página /entrar ainda aponta o iframe para o app IO. Esse src vira o login da torratorra. */
export function isTorraLoginSrc(src: string): boolean {
	try {
		const url = new URL(src, 'https://www.lojastorra.com.br');
		return url.pathname === LOGIN_PATH;
	} catch {
		return false;
	}
}
