import { describe, expect, test } from 'bun:test';

import { stripBreadcrumbTrailingSlash } from './stripBreadcrumbTrailingSlash';

describe('stripBreadcrumbTrailingSlash', () => {
	test('keeps root slash', () => {
		expect(stripBreadcrumbTrailingSlash('/')).toBe('/');
	});

	test('strips trailing slash from relative path', () => {
		expect(stripBreadcrumbTrailingSlash('/calcados/')).toBe('/calcados');
		expect(stripBreadcrumbTrailingSlash('/calcados/feminino-calcados/')).toBe(
			'/calcados/feminino-calcados',
		);
	});

	test('strips trailing slash from absolute URL', () => {
		expect(
			stripBreadcrumbTrailingSlash('https://www.lojastorra.com.br/calcados/'),
		).toBe('https://www.lojastorra.com.br/calcados');
	});

	test('leaves path without trailing slash unchanged', () => {
		expect(stripBreadcrumbTrailingSlash('/calcados')).toBe('/calcados');
		expect(
			stripBreadcrumbTrailingSlash(
				'https://www.lojastorra.com.br/sandalia/p',
			),
		).toBe('https://www.lojastorra.com.br/sandalia/p');
	});

	test('handles empty', () => {
		expect(stripBreadcrumbTrailingSlash('')).toBe('');
		expect(stripBreadcrumbTrailingSlash(null)).toBe('');
		expect(stripBreadcrumbTrailingSlash(undefined)).toBe('');
	});
});
