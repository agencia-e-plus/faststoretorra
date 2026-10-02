import { describe, expect, test } from 'bun:test';
import { formatPriceFacetValue, parsePriceFacetValue, priceFacetValuesMatch } from './priceFacet';

describe('price facet value', () => {
	test('keeps the Intelligent Search from:to shape', () => {
		expect(formatPriceFacetValue(12.99, 50)).toBe('12.99:50');
	});

	test('parses the original VTEX value and the slider value', () => {
		expect(parsePriceFacetValue('12.99:50')).toEqual({ from: 12.99, to: 50 });
		expect(parsePriceFacetValue('12.99-to-50.00')).toEqual({ from: 12.99, to: 50 });
	});

	test('matches a bucket against either stored format', () => {
		expect(priceFacetValuesMatch('12.99:50', 12.99, 50)).toBe(true);
		expect(priceFacetValuesMatch('12.99-to-50.00', 12.99, 50)).toBe(true);
		expect(priceFacetValuesMatch('50:70', 12.99, 50)).toBe(false);
		expect(priceFacetValuesMatch('not-a-range', 12.99, 50)).toBe(false);
	});
});
