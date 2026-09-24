import { describe, expect, test } from 'bun:test';
import type { ShippingSla } from '@faststore/core/api';
import { getMinCartDeliveryPrice } from './utils';

const delivery = (price: number) => ({ deliveryChannel: 'delivery', price }) as ShippingSla;
const pickup = (price: number) => ({ deliveryChannel: 'pickup-in-point', price }) as ShippingSla;

describe('getMinCartDeliveryPrice', () => {
	test('sums the cheapest delivery for each cart item', () => {
		expect(
			getMinCartDeliveryPrice([
				{ slas: [delivery(4.43), delivery(4.84), pickup(0)] },
				{ slas: [delivery(6.04), delivery(6.61), pickup(0)] },
			]),
		).toBeCloseTo(10.47);
	});

	test('does not show a partial quote if an item has no delivery', () => {
		expect(getMinCartDeliveryPrice([{ slas: [delivery(4.43)] }, { slas: [pickup(0)] }])).toBeNull();
	});
});
