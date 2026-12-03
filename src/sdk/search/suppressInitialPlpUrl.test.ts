import { describe, expect, test } from 'bun:test';
import { isSeoOnlyPlpSearch } from './suppressInitialPlpUrl';

describe('isSeoOnlyPlpSearch', () => {
	test('URL limpa ou só page/sort/q', () => {
		expect(isSeoOnlyPlpSearch('')).toBe(true);
		expect(isSeoOnlyPlpSearch('?')).toBe(true);
		expect(isSeoOnlyPlpSearch('?page=2')).toBe(true);
		expect(isSeoOnlyPlpSearch('?sort=release_desc&page=50')).toBe(true);
		expect(isSeoOnlyPlpSearch('q=camiseta')).toBe(true);
	});

	test('facets / category sujam a URL', () => {
		expect(isSeoOnlyPlpSearch('?page=2&facets=category-1&category-1=Masculino')).toBe(false);
		expect(isSeoOnlyPlpSearch('?category-1=Masculino')).toBe(false);
	});
});
