const ACCOUNT = 'torratorra';
const STORE_ORIGIN = 'https://www.lojastorra.com.br';

/** Host em que o VTEX ID da torratorra aceita o retorno do Google. Localhost usa a loja publicada. */
export function storeCallbackOrigin(pageOrigin: string): string {
	const host = new URL(pageOrigin).hostname;
	if (host === 'lojastorra.com.br' || host.endsWith('.lojastorra.com.br')) {
		return pageOrigin;
	}
	return STORE_ORIGIN;
}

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
		if (response.status === 401 && text.includes('bloqueado temporariamente')) {
			return { authStatus: 'BlockedUser' };
		}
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

/** popup=false faz o VTEX ID gravar o cookie e redirecionar. popup=true só fecha um popup. */
export function googleOAuthTargets(pageOrigin: string, returnPath: string): { callbackUrl: string; returnUrl: string } {
	const callbackOrigin = storeCallbackOrigin(pageOrigin);
	const path = returnPath.startsWith('/') ? returnPath : '/';
	return {
		callbackUrl: `${callbackOrigin}/api/vtexid/oauth/finish?popup=false`,
		returnUrl: `${callbackOrigin}${path}`,
	};
}

export async function googleLoginUrl(pageOrigin: string, returnPath: string): Promise<string> {
	const { callbackUrl, returnUrl } = googleOAuthTargets(pageOrigin, returnPath);
	const start = new URL('/api/vtexid/pub/authentication/start', pageOrigin);
	start.searchParams.set('scope', ACCOUNT);
	start.searchParams.set('accountName', ACCOUNT);
	start.searchParams.set('callbackUrl', callbackUrl);
	start.searchParams.set('returnUrl', returnUrl);

	const response = await fetch(start, { credentials: 'include' });
	if (!response.ok) {
		throw new Error(`VTEX ID respondeu ${response.status}`);
	}

	const data = (await response.json()) as { authenticationToken?: string };
	if (!data.authenticationToken) {
		throw new Error('VTEX ID não devolveu token');
	}

	const redirect = new URL('/api/vtexid/pub/authentication/oauth/redirect', pageOrigin);
	redirect.searchParams.set('providerName', 'Google');
	redirect.searchParams.set('authenticationToken', data.authenticationToken);
	return redirect.toString();
}

export function authErrorMessage(status: string | undefined, mode: 'password' | 'code'): string {
	if (status === 'WrongCredentials') {
		return mode === 'code' ? 'Código incorreto.' : 'E-mail ou senha incorretos.';
	}
	if (status === 'InvalidEmail') {
		return 'Informe um e-mail válido.';
	}
	if (status === 'BlockedUser') {
		return 'Seu login está bloqueado temporariamente. Tente novamente em alguns minutos.';
	}
	if (status === 'InvalidToken' || status === 'ExpiredToken') {
		return 'A sessão de login expirou. Tente de novo.';
	}
	return 'Não foi possível entrar. Tente de novo.';
}
