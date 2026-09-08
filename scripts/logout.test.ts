import { describe, expect, test } from 'bun:test';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/fs/logout/route';

function logout(hostname: string) {
	return POST(
		new NextRequest(`https://${hostname}/api/fs/logout`, {
			headers: {
				host: hostname,
				cookie: 'VtexIdclientAutCookie=opaque; vid_rt=opaque',
			},
		}),
	);
}

describe('logout cookie cleanup', () => {
	test('clears the configured production parent domain', () => {
		const cookies = logout('www.lojastorra.com.br').headers.getSetCookie();
		expect(cookies.some((cookie) => cookie.includes('Domain=lojastorra.com.br'))).toBe(true);
		expect(cookies.some((cookie) => cookie.includes('Domain=.lojastorra.com.br'))).toBe(true);
		expect(cookies.some((cookie) => cookie.includes('Domain=.vtex.app'))).toBe(false);
	});

	test('does not derive a broad parent from a preview host', () => {
		const cookies = logout('sfj-123--torrafaststore.preview.vtex.app').headers.getSetCookie();
		expect(cookies.some((cookie) => cookie.includes('Domain=.vtex.app'))).toBe(false);
		expect(cookies.some((cookie) => cookie.includes('Domain=lojastorra.com.br'))).toBe(false);
	});
});
