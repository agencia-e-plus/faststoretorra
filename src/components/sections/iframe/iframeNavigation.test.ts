import { describe, expect, test } from 'bun:test';

import { resolveIframeTopNavigation } from './iframeNavigation';

const origin = 'https://www.lojastorra.com.br';
const parent = `${origin}/entrar?returnUrl=/wishlist`;

describe('resolveIframeTopNavigation', () => {
	test('login ainda aberto não sai da página', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/api/io/login',
				iframeHref: `${origin}/api/io/login?returnUrl=%2Fwishlist`,
				parentHref: parent,
			}),
		).toBeNull();
		expect(
			resolveIframeTopNavigation({
				iframePath: '/login',
				iframeHref: `${origin}/login?returnUrl=%2Fwishlist`,
				parentHref: parent,
			}),
		).toBeNull();
	});

	test('iframe em /wishlist leva a página pai para a wishlist', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/wishlist',
				iframeHref: `${origin}/wishlist`,
				parentHref: parent,
			}),
		).toBe(`${origin}/wishlist`);
	});

	test('redirect do VTEX ID sobe para a janela de cima', () => {
		const href = `${origin}/api/vtexid/pub/authentication/redirect?returnUrl=${encodeURIComponent(`${origin}/wishlist`)}`;
		expect(
			resolveIframeTopNavigation({
				iframePath: '/api/vtexid/pub/authentication/redirect',
				iframeHref: href,
				parentHref: parent,
			}),
		).toBe(href);
	});

	test('returnUrl de outro domínio é ignorado', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/wishlist',
				iframeHref: `${origin}/wishlist`,
				parentHref: `${origin}/entrar?returnUrl=${encodeURIComponent('https://evil.example/wishlist')}`,
			}),
		).toBeNull();

		const href = `${origin}/api/vtexid/pub/authentication/redirect?returnUrl=${encodeURIComponent('https://evil.example/phish')}`;
		expect(
			resolveIframeTopNavigation({
				iframePath: '/api/vtexid/pub/authentication/redirect',
				iframeHref: href,
				parentHref: parent,
			}),
		).toBeNull();
	});

	test('página sem returnUrl não segue o iframe', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/account',
				iframeHref: `${origin}/account`,
				parentHref: `${origin}/minha-conta`,
			}),
		).toBeNull();
	});

	test('home e checkout continuam quebrando o iframe', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/',
				parentHref: `${origin}/minha-conta`,
			}),
		).toBe('/');
		expect(
			resolveIframeTopNavigation({
				iframePath: '/checkout',
				parentHref: `${origin}/entrar`,
			}),
		).toBe(`${origin}/checkout`);
	});

	test('returnUrl igual à página atual não entra em loop', () => {
		expect(
			resolveIframeTopNavigation({
				iframePath: '/entrar',
				iframeHref: `${origin}/entrar`,
				parentHref: `${origin}/entrar?returnUrl=/entrar`,
			}),
		).toBeNull();
	});
});
