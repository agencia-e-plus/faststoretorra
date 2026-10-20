const ACCOUNT = 'torratorra';

export interface AuthResult {
	authStatus?: string;
}

function formBody(fields: Record<string, string>): URLSearchParams {
	return new URLSearchParams(fields);
}

async function postForm(path: string, fields: Record<string, string>): Promise<AuthResult> {
	const response = await fetch(path, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: formBody(fields),
	});

	const text = await response.text();
	if (!response.ok) {
		throw new Error(`VTEX ID respondeu ${response.status}`);
	}

	if (!text) {
		return {};
	}

	return JSON.parse(text) as AuthResult;
}

export async function startTorraLogin(origin: string): Promise<string> {
	const url = new URL('/api/vtexid/pub/authentication/start', origin);
	url.searchParams.set('scope', ACCOUNT);
	url.searchParams.set('accountName', ACCOUNT);
	const host = new URL(origin).hostname;
	if (host === 'lojastorra.com.br' || host.endsWith('.lojastorra.com.br')) {
		url.searchParams.set('callbackUrl', `${origin}/`);
	}

	const response = await fetch(url, { credentials: 'include' });
	if (!response.ok) {
		throw new Error(`VTEX ID respondeu ${response.status}`);
	}

	const data = (await response.json()) as { authenticationToken?: string };
	if (!data.authenticationToken) {
		throw new Error('VTEX ID não devolveu token');
	}

	return data.authenticationToken;
}

export function loginWithPassword(token: string, email: string, password: string): Promise<AuthResult> {
	return postForm('/api/vtexid/pub/authentication/classic/validate', {
		login: email,
		password,
		authenticationToken: token,
	});
}

export function sendAccessKey(token: string, email: string): Promise<AuthResult> {
	return postForm('/api/vtexid/pub/authentication/accesskey/send', {
		email,
		locale: 'pt-BR',
		authenticationToken: token,
	});
}

export function validateAccessKey(token: string, email: string, code: string): Promise<AuthResult> {
	return postForm('/api/vtexid/pub/authentication/accesskey/validate', {
		login: email,
		accesskey: code,
		authenticationToken: token,
	});
}

export function authErrorMessage(status: string | undefined, mode: 'password' | 'code'): string {
	if (status === 'WrongCredentials') {
		return mode === 'code' ? 'Código incorreto.' : 'E-mail ou senha incorretos.';
	}
	if (status === 'InvalidEmail') {
		return 'Informe um e-mail válido.';
	}
	if (status === 'BlockedUser') {
		return 'Esta conta está bloqueada.';
	}
	if (status === 'InvalidToken' || status === 'ExpiredToken') {
		return 'A sessão de login expirou. Tente de novo.';
	}
	return 'Não foi possível entrar. Tente de novo.';
}
