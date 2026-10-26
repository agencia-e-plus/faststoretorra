import { describe, expect, test } from 'bun:test';
import { resolveProductPageInfo } from './productPageInfo';

describe('resolveProductPageInfo', () => {
	test('uses VTEX cursors when after and before are arrays', () => {
		expect(
			resolveProductPageInfo({
				recordsFiltered: 10,
				page: 0,
				count: 24,
				pagination: { after: [{ index: 1 }], before: [] },
			}),
		).toEqual({ hasNextPage: true, hasPreviousPage: false });
	});

	test('derives the next page when v1 omits the cursors', () => {
		expect(
			resolveProductPageInfo({
				recordsFiltered: 19308,
				page: 0,
				count: 12,
				pagination: { count: 50, perPage: 12 },
			}),
		).toEqual({ hasNextPage: true, hasPreviousPage: false });
	});

	test('marks the previous page from the zero-based offset', () => {
		expect(
			resolveProductPageInfo({
				recordsFiltered: 48,
				page: 1,
				count: 24,
				pagination: { perPage: 24 },
			}),
		).toEqual({ hasNextPage: false, hasPreviousPage: true });
	});

	test('stops on the last partial page', () => {
		expect(
			resolveProductPageInfo({
				recordsFiltered: 30,
				page: 1,
				count: 24,
				pagination: null,
			}),
		).toEqual({ hasNextPage: false, hasPreviousPage: true });
	});
});
