import { session } from '../../../../discovery.config';
import { BASE_URL } from '../../../constants';
import { LOW_STOCK_THRESHOLD } from '../product';

function getSalesChannel(): string {
	try {
		const channel = JSON.parse(session.channel) as { salesChannel?: number | string };
		return channel.salesChannel != null ? String(channel.salesChannel) : '1';
	} catch {
		return '1';
	}
}

interface SimulationItem {
	quantity?: number;
	availability?: string;
}

interface SimulationResponse {
	items?: SimulationItem[];
}

/**
 * Probes Checkout simulation with `LOW_STOCK_THRESHOLD` units.
 * Intelligent Search hides real inventory (AvailableQuantity = 10000).
 * If Checkout returns fewer units than the probe, that value is the real remaining stock.
 */
export async function getCheckoutAvailableQuantity(skuId: string, sellerId: string): Promise<number | null> {
	const sku = skuId.trim();
	const seller = sellerId.trim() || '1';

	if (!sku) return null;

	const response = await fetch(`${BASE_URL}/api/checkout/pub/orderForms/simulation?sc=${getSalesChannel()}`, {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			items: [{ id: sku, quantity: LOW_STOCK_THRESHOLD, seller }],
			country: 'BRA',
		}),
	});

	if (!response.ok) {
		return null;
	}

	const data = (await response.json()) as SimulationResponse;
	const quantity = data.items?.[0]?.quantity;

	return typeof quantity === 'number' && Number.isFinite(quantity) ? quantity : null;
}
