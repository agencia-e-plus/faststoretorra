import { describe, expect, test } from 'bun:test';

import { isAccountSrc, isTorraLoginSrc } from './isTorraLoginSrc';
import { loginReturnPath, safeReturnPath } from './safeReturnPath';
import { authErrorMessage, googleOAuthTargets, storeCallbackOrigin } from './torraVtexId';

const origin = 'https://www.lojastorra.com.br';

describe('isTorraLoginSrc', () => {
	test('reconhece o iframe de login do CMS', () => {
		expect(isTorraLoginSrc('/api/io/login')).toBe(true);
		expect(isTorraLoginSrc(`${origin}/api/io/login?returnUrl=%2Fwishlist`)).toBe(true);
		expect(isTorraLoginSrc('/login')).toBe(true);
		expect(isTorraLoginSrc('/institucional/politica-de-entrega')).toBe(false);
	});
});

describe('isAccountSrc', () => {
	test('reconhece minha conta e pedidos', () => {
		expect(isAccountSrc('/account#/orders')).toBe(true);
		expect(isAccountSrc('/account#/profile')).toBe(true);
		expect(isAccountSrc('/api/io/login')).toBe(false);
	});
});

describe('loginReturnPath', () => {
	test('permanece na página que pediu login', () => {
		expect(loginReturnPath(`${origin}/meus-pedidos`)).toBe('/meus-pedidos');
		expect(loginReturnPath(`${origin}/entrar?returnUrl=/wishlist`)).toBe('/wishlist');
		expect(loginReturnPath(`${origin}/entrar`)).toBe('/');
	});
});

describe('safeReturnPath', () => {
	test('mantém caminho interno e recusa outro host', () => {
		expect(safeReturnPath('/wishlist', origin)).toBe('/wishlist');
		expect(safeReturnPath('https://evil.example/wishlist', origin)).toBe('/');
		expect(safeReturnPath('/entrar', origin)).toBe('/');
		expect(safeReturnPath(null, origin)).toBe('/');
	});
});

describe('storeCallbackOrigin', () => {
	test('localhost usa o host da loja para o Google aceitar o retorno', () => {
		expect(storeCallbackOrigin('http://localhost:3000')).toBe('https://www.lojastorra.com.br');
		expect(storeCallbackOrigin('https://www.lojastorra.com.br')).toBe('https://www.lojastorra.com.br');
	});
});

describe('googleOAuthTargets', () => {
	test('pede retorno na loja em vez de ficar no popup do Google', () => {
		expect(googleOAuthTargets('http://localhost:3000', '/wishlist')).toEqual({
			callbackUrl: 'https://www.lojastorra.com.br/api/vtexid/oauth/finish?popup=false',
			returnUrl: 'https://www.lojastorra.com.br/wishlist',
		});
	});
});

describe('authErrorMessage', () => {
	test('diferencia senha e código', () => {
		expect(authErrorMessage('WrongCredentials', 'password')).toBe('E-mail ou senha incorretos.');
		expect(authErrorMessage('WrongCredentials', 'code')).toBe('Código incorreto.');
	});
});
