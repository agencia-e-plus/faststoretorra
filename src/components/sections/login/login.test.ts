import { describe, expect, test } from 'bun:test';

import { isTorraLoginSrc } from './isTorraLoginSrc';
import { safeReturnPath } from './safeReturnPath';
import { authErrorMessage } from './torraVtexId';

const origin = 'https://www.lojastorra.com.br';

describe('isTorraLoginSrc', () => {
	test('reconhece o iframe de login do CMS', () => {
		expect(isTorraLoginSrc('/api/io/login')).toBe(true);
		expect(isTorraLoginSrc(`${origin}/api/io/login?returnUrl=%2Fwishlist`)).toBe(true);
		expect(isTorraLoginSrc('/institucional/politica-de-entrega')).toBe(false);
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

describe('authErrorMessage', () => {
	test('diferencia senha e código', () => {
		expect(authErrorMessage('WrongCredentials', 'password')).toBe('E-mail ou senha incorretos.');
		expect(authErrorMessage('WrongCredentials', 'code')).toBe('Código incorreto.');
	});
});
