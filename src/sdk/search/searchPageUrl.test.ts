import { describe, expect, test } from 'bun:test';
import { applySearchPageToLocation, getSearchPageHref } from './searchPageUrl';

describe('getSearchPageHref', () => {
	test('omits page=0 to keep the first page URL clean', () => {
		expect(getSearchPageHref('/feminino?sort=release_desc', 0)).toBe('/feminino?sort=release_desc');
	});

	test('sets the 1-based page query param (VTEX)', () => {
		expect(getSearchPageHref('/feminino', 1)).toBe('/feminino?page=2');
		expect(getSearchPageHref('/feminino?sort=release_desc', 2)).toBe('/feminino?sort=release_desc&page=3');
	});

	test('replaces an existing page param', () => {
		expect(getSearchPageHref('/feminino?page=3', 1)).toBe('/feminino?page=2');
		expect(getSearchPageHref('/feminino?page=3', 0)).toBe('/feminino');
	});
});

describe('applySearchPageToLocation', () => {
	test('writes only the page param through applySearchState', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			2,
			(url) => applied.push(`${url.pathname}${url.search}`),
			'https://loja.test/feminino',
		);
		expect(applied).toEqual(['/feminino?page=3']);
	});

	test('removes the page param when returning to the first page', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			0,
			(url) => applied.push(`${url.pathname}${url.search}`),
			'https://loja.test/feminino?page=2&sort=release_desc',
		);
		expect(applied).toEqual(['/feminino?sort=release_desc']);
	});
});
