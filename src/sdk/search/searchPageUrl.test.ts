import { describe, expect, test } from 'bun:test';
import { applySearchPageToLocation, getSearchPageHref, normalizeSdkPageParamToPublicUrl } from './searchPageUrl';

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
	test('passa page 0-based para applySearchState (conversão 1-based fica no normalizer)', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			2,
			(url) => applied.push(`${url.pathname}${url.search}`),
			'https://loja.test/feminino',
		);
		expect(applied).toEqual(['/feminino?page=2']);
	});

	test('primeira página (sdk 0) remove o param antes do applySearchState', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			0,
			(url) => applied.push(`${url.pathname}${url.search}`),
			'https://loja.test/feminino?page=2&sort=release_desc',
		);
		expect(applied).toEqual(['/feminino?sort=release_desc']);
	});

	test('com normalizer público: Ver mais da pág. 1 → ?page=2 (não 3)', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			1,
			(url) => {
				normalizeSdkPageParamToPublicUrl(url);
				applied.push(`${url.pathname}${url.search}`);
			},
			'https://loja.test/masculino',
		);
		expect(applied).toEqual(['/masculino?page=2']);
	});

	test('remove facets/category ao paginar (URL SEO limpa)', () => {
		const applied: string[] = [];
		applySearchPageToLocation(
			1,
			(url) => {
				normalizeSdkPageParamToPublicUrl(url);
				applied.push(`${url.pathname}${url.search}`);
			},
			'https://loja.test/masculino/camisetas?category-1=Masculino&facets=category-1&sort=release_desc',
		);
		expect(applied).toEqual(['/masculino/camisetas?sort=release_desc&page=2']);
	});
});
