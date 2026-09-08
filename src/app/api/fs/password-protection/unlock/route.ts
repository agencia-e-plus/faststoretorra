import storeConfig from 'discovery.config';
import { COOKIE_NAME, TOKEN_TTL_SECONDS } from '../../../../../server/password-protection-service';
import { sessionUrl, passwordProtectionTimeouts } from '../../../../../server/password-protection/webops-api';

export async function POST(request: Request) {
	const headers = new Headers({ 'Cache-Control': 'private, no-store' });
	try {
		const { password } = await request.json();
		if (typeof password !== 'string' || !password) {
			return Response.json({ success: false, error: 'Password is required' }, { status: 400, headers });
		}
		const upstream = await fetch(sessionUrl(), {
			method: 'POST',
			cache: 'no-store',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ storeId: storeConfig.api.storeId, password }),
			signal: AbortSignal.timeout(passwordProtectionTimeouts.defaultMs),
		});
		if (!upstream.ok) {
			const denied = upstream.status === 401 || upstream.status === 403;
			return Response.json(
				{ success: false, error: denied ? 'Invalid password' : 'Service temporarily unavailable' },
				{ status: denied ? 401 : 503, headers },
			);
		}
		const data = (await upstream.json()) as { valid?: boolean; token?: string };
		if (data.valid !== true || typeof data.token !== 'string' || !/^[A-Za-z0-9_.-]+$/.test(data.token)) {
			return Response.json({ success: false, error: 'Invalid password' }, { status: 401, headers });
		}
		const returnTo = new URL(request.url).searchParams.get('returnTo') ?? '/';
		const redirectUrl =
			returnTo.startsWith('/') && !returnTo.startsWith('//') && !returnTo.includes('\\') ? returnTo : '/';
		headers.append(
			'Set-Cookie',
			`${COOKIE_NAME}=${data.token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${TOKEN_TTL_SECONDS}`,
		);
		return Response.json({ success: true, redirectUrl }, { headers });
	} catch {
		return Response.json({ success: false, error: 'Service temporarily unavailable' }, { status: 503, headers });
	}
}
