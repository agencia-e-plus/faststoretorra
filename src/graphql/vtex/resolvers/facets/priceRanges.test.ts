import { describe, expect, test } from 'bun:test';
import { mapPriceRanges } from './priceRanges';

describe('mapPriceRanges', () => {
	test('keeps the original VTEX buckets and sorts them by price', () => {
		expect(
			mapPriceRanges([
				{ quantity: 3482, name: '', key: 'price', selected: false, range: { from: 12.99, to: 50 } },
				{ quantity: 2209, name: '', key: 'price', selected: false, range: { from: 70, to: 245.99 } },
				{ quantity: 1362, name: '', key: 'price', selected: false, range: { from: 50, to: 70 } },
			]),
		).toEqual([
			{ from: 12.99, to: 50, quantity: 3482, selected: false },
			{ from: 50, to: 70, quantity: 1362, selected: false },
			{ from: 70, to: 245.99, quantity: 2209, selected: false },
		]);
	});

	test('drops values that are not a finite range', () => {
		expect(mapPriceRanges([{ name: 'P' }, { range: { from: 10, to: 1 } }, null])).toEqual([]);
		expect(mapPriceRanges(undefined)).toEqual([]);
	});
});
