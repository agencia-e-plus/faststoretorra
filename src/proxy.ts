import { NextResponse, type NextRequest } from 'next/server';
import storeConfig from '../discovery.config.js';
import { PasswordProtectionService } from './server/password-protection-service';
import {
	clearedDraftCookie,
	draftCookie,
	draftFromRequest,
	isDraftHostAllowed,
	parseDraftPointer,
} from './server/deco-draft';

const isAsset = (pathname: string) =>
	pathname.startsWith('/_next/') || pathname === '/favicon.ico' || /\.[^/]+$/.test(pathname);

function isBypassPath(pathname: string) {
	return pathname.startsWith('/api/') || pathname === '/password-protection' || isAsset(pathname);
}

function copyCookies(source: NextResponse, target: NextResponse) {
	for (const cookie of source.cookies.getAll()) target.cookies.set(cookie);
}

export async function proxy(request: NextRequest) {
	const pathname = request.nextUrl.pathname;
	if (pathname.startsWith('/_secure/account')) return NextResponse.redirect(storeConfig.accountUrl);
	if (pathname.startsWith('/draft-preview')) {
		return NextResponse.rewrite(new URL('/404', request.url));
	}
	if (isBypassPath(pathname)) return NextResponse.next();

	const protection = await new PasswordProtectionService().checkStoreProtection(request);
	if (protection.response.status !== 200) return protection.response;

	const draft = draftFromRequest(request.url, request.headers.get('cookie'));
	if (draft.kind === 'off') {
		const response = protection.response;
		response.headers.append('Set-Cookie', clearedDraftCookie());
		return response;
	}
	if (
		draft.kind !== 'pointer' ||
		!parseDraftPointer(draft.pointer) ||
		!isDraftHostAllowed(request.nextUrl.hostname)
	) {
		return protection.response;
	}

	const target = new URL(request.url);
	target.pathname = `/draft-preview${pathname === '/' ? '' : pathname}`;
	target.searchParams.set('__draft', draft.pointer);
	target.searchParams.set('__draft-route', '1');
	const requestHeaders = new Headers(request.headers);
	requestHeaders.set('x-torra-draft-route', '1');
	const response = NextResponse.rewrite(target, { request: { headers: requestHeaders } });
	response.headers.set('Cache-Control', 'private, no-store');
	copyCookies(protection.response, response);
	if (draft.fromParam)
		response.headers.append('Set-Cookie', draftCookie(draft.pointer, request.nextUrl.protocol === 'https:'));
	return response;
}

export const config = {
	matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

export default proxy;
