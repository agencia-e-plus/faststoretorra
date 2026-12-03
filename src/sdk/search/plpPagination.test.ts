import { describe, expect, test } from 'bun:test';
import { MAX_PLP_PAGES, getPlpTotalPages } from './plpPagination';

describe('getPlpTotalPages', () => {
	test('usa o pageSize da vitrine (24), não 36', () => {
		expect(getPlpTotalPages(7883, 24)).toBe(MAX_PLP_PAGES);
		// 1265/24 = 53 → teto 50; com 36 cairia em 36 (bug SAIO)
		expect(getPlpTotalPages(1265, 24)).toBe(MAX_PLP_PAGES);
		expect(getPlpTotalPages(1265, 36)).toBe(Math.ceil(1265 / 36));
		expect(getPlpTotalPages(240, 24)).toBe(10);
	});

	test('teto 50 páginas', () => {
		expect(getPlpTotalPages(10_000, 24)).toBe(50);
	});

	test('entradas inválidas', () => {
		expect(getPlpTotalPages(0, 24)).toBe(0);
		expect(getPlpTotalPages(100, 0)).toBe(0);
	});
});
