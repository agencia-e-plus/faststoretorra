import { expect, test } from 'bun:test';
import { serializePageData } from '../src/server/serialize-page-data';

test('converts nested GraphQL null-prototype results into RSC-safe plain page props', () => {
	const product = Object.assign(Object.create(null), {
		sku: '123',
		image: [Object.assign(Object.create(null), { url: 'https://example.com/product.jpg' })],
		offers: null,
	});
	const result = serializePageData({ product, isValidating: false });
	expect(Object.getPrototypeOf(result.product)).toBe(Object.prototype);
	expect(Object.getPrototypeOf(result.product.image[0])).toBe(Object.prototype);
	expect(result.product.sku).toBe('123');
	expect(result.product.offers).toBeNull();
	expect(result.isValidating).toBe(false);
	expect(Object.getPrototypeOf(product)).toBeNull();
});
