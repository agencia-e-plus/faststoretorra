import { describe, expect, test } from 'bun:test';
import { getFreeShippingRemaining, isPostalCodeInRanges } from './free-shipping';

const base = { cartSubtotal: 0, productPrice: 100, target: 199.99, categoryNames: ['Feminino', 'Jaquetas'] };

describe('isPostalCodeInRanges', () => {
	test('matches a CEP inside a range, with or without mask', () => {
		const ranges = [{ from: '01000-000', to: '19999-999' }];
		expect(isPostalCodeInRanges('04538-133', ranges)).toBe(true);
		expect(isPostalCodeInRanges('04538133', ranges)).toBe(true);
		expect(isPostalCodeInRanges('69099-999', ranges)).toBe(false);
	});
});

describe('getFreeShippingRemaining', () => {
	test('returns how much is missing after adding the product (Sul/Sudeste by default)', () => {
		expect(getFreeShippingRemaining({ ...base, postalCode: '04538-133', cartSubtotal: 95.97 })).toBe(4.02);
	});

	test('returns 0 when cart + product reach the target', () => {
		expect(getFreeShippingRemaining({ ...base, postalCode: '90010-000', cartSubtotal: 99.99 })).toBe(0);
	});

	test('does not apply outside the CEP ranges', () => {
		expect(getFreeShippingRemaining({ ...base, postalCode: '69099-999' })).toBeNull();
	});

	test('does not apply to excluded categories (Casa by default, accent/case-insensitive)', () => {
		expect(getFreeShippingRemaining({ ...base, postalCode: '04538-133', categoryNames: ['casa'] })).toBeNull();
	});

	test('uses CMS ranges and can be disabled', () => {
		const config = { postalCodeRanges: [{ from: '69000-000', to: '69299-999' }] };
		expect(getFreeShippingRemaining({ ...base, postalCode: '69099-999', config })).toBe(99.99);
		expect(getFreeShippingRemaining({ ...base, postalCode: '04538-133', config })).toBeNull();
		expect(getFreeShippingRemaining({ ...base, postalCode: '04538-133', config: { enabled: false } })).toBeNull();
	});

	test('needs a global free shipping target', () => {
		expect(getFreeShippingRemaining({ ...base, postalCode: '04538-133', target: undefined })).toBeNull();
	});
});
