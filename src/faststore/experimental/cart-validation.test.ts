import { describe, expect, test } from 'bun:test';
import { createBaseStore, optimistic } from '@faststore/sdk';
import { isSameCartSnapshot } from './cart-validation';

const snapshot = {
	id: 'order-form-id',
	items: [{ id: 'sku::1', quantity: 1, price: 99 }],
	messages: [],
	shouldSplitItem: true,
};

describe('cart validation snapshots', () => {
	test('acknowledges an unchanged validated cart', () => {
		expect(isSameCartSnapshot(snapshot, structuredClone(snapshot))).toBe(true);
	});

	test('does not acknowledge a corrected cart', () => {
		expect(
			isSameCartSnapshot(snapshot, {
				...snapshot,
				items: [{ ...snapshot.items[0], quantity: 2 }],
			}),
		).toBe(false);
	});

	test('converges after one correction and validates a later user edit', async () => {
		let validations = 0;
		const store = optimistic(async (current: typeof snapshot) => {
			validations += 1;
			const corrected = {
				...current,
				items: [{ ...current.items[0], quantity: 2 }],
			};
			return isSameCartSnapshot(current, corrected) ? null : corrected;
		})(createBaseStore(snapshot));

		store.set(snapshot);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(validations).toBe(2);
		expect(store.read().items[0].quantity).toBe(2);

		store.set({ ...store.read(), items: [{ ...store.read().items[0], quantity: 3 }] });
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(validations).toBe(4);
		expect(store.read().items[0].quantity).toBe(2);
	});

	test('validates an explicit same-cart set after acknowledgement', async () => {
		let validations = 0;
		const store = optimistic(async (current: typeof snapshot) => {
			validations += 1;
			return isSameCartSnapshot(current, { ...current, items: current.items.map((item) => ({ ...item })) })
				? null
				: current;
		})(createBaseStore(snapshot));

		store.set(snapshot);
		await new Promise((resolve) => setTimeout(resolve, 0));
		store.set(store.read());
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(validations).toBe(2);
	});

	test('detects cart metadata, price, and item-count changes while ignoring key order', () => {
		expect(
			isSameCartSnapshot(snapshot, {
				shouldSplitItem: true,
				messages: [],
				items: [{ price: 99, quantity: 1, id: 'sku::1' }],
				id: 'order-form-id',
			}),
		).toBe(true);
		expect(isSameCartSnapshot(snapshot, { ...snapshot, shouldSplitItem: false })).toBe(false);
		expect(isSameCartSnapshot(snapshot, { ...snapshot, messages: [{ text: 'changed' }] })).toBe(false);
		expect(isSameCartSnapshot(snapshot, { ...snapshot, items: [{ ...snapshot.items[0], price: 100 }] })).toBe(
			false,
		);
		expect(isSameCartSnapshot(snapshot, { ...snapshot, items: [] })).toBe(false);
	});
});
