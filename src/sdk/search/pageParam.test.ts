import { describe, expect, test } from 'bun:test';
import { applyOneBasedUrlPageToSdkSearchParams, sdkPageToUrlPageParam, urlPageParamToSdkPage } from './pageParam';

describe('urlPageParamToSdkPage', () => {
	test('ausente ou inválido → 0', () => {
		expect(urlPageParamToSdkPage(null)).toBe(0);
		expect(urlPageParamToSdkPage('')).toBe(0);
		expect(urlPageParamToSdkPage('0')).toBe(0);
		expect(urlPageParamToSdkPage('x')).toBe(0);
	});

	test('VTEX 1-based → SDK 0-based', () => {
		expect(urlPageParamToSdkPage('1')).toBe(0);
		expect(urlPageParamToSdkPage('2')).toBe(1);
		expect(urlPageParamToSdkPage('3')).toBe(2);
	});
});

describe('sdkPageToUrlPageParam', () => {
	test('primeira página omite param', () => {
		expect(sdkPageToUrlPageParam(0)).toBeNull();
		expect(sdkPageToUrlPageParam(-1)).toBeNull();
	});

	test('SDK 0-based → URL 1-based', () => {
		expect(sdkPageToUrlPageParam(1)).toBe('2');
		expect(sdkPageToUrlPageParam(2)).toBe('3');
	});
});

describe('applyOneBasedUrlPageToSdkSearchParams', () => {
	test('page=1 legado vira ausência (SDK página 0)', () => {
		const url = new URL('/5829?sort=release_desc&page=1', 'http://localhost');
		applyOneBasedUrlPageToSdkSearchParams(url);
		expect(url.searchParams.has('page')).toBe(false);
	});

	test('page=2 legado vira page=1 no parse do SDK', () => {
		const url = new URL('/feminino?page=2', 'http://localhost');
		applyOneBasedUrlPageToSdkSearchParams(url);
		expect(url.searchParams.get('page')).toBe('1');
	});
});
