import { session } from '../../../../discovery.config';
import { BASE_URL } from '../../../constants';
import { fetchWithTimeout } from '../../../http-clients/fetchWithTimeout';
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
	id?: string;
	quantity?: number;
	availability?: string;
}

interface SimulationResponse {
	items?: SimulationItem[];
}

export type SkuAvailableQuantityItem = {
	skuId: string;
	quantity: number | null;
};

/**
 * Probes Checkout simulation with `LOW_STOCK_THRESHOLD` units per SKU.
 * Intelligent Search hides real inventory (AvailableQuantity = 10000).
 * If Checkout returns fewer units than the probe, that value is used as cart cap (PDP usa catálogo).
 */
export async function getCheckoutAvailableQuantities(
	skuIds: string[],
	sellerId: string,
): Promise<SkuAvailableQuantityItem[]> {
	const unique = skuIds
		.map((skuId) => skuId.trim())
		.filter((skuId, index, list) => Boolean(skuId) && list.indexOf(skuId) === index);
	const seller = sellerId.trim() || '1';

	if (unique.length === 0) return [];

	const response = await fetchWithTimeout(
		`${BASE_URL}/api/checkout/pub/orderForms/simulation?sc=${getSalesChannel()}`,
		{
			method: 'POST',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				items: unique.map((id) => ({ id, quantity: LOW_STOCK_THRESHOLD, seller })),
				country: 'BRA',
			}),
		},
	);

	if (!response.ok) {
		return unique.map((skuId) => ({ skuId, quantity: null }));
	}

	const data = (await response.json()) as SimulationResponse;
	const items = data.items ?? [];

	return unique.map((skuId) => {
		const match = items.find((item) => String(item.id) === skuId);

		// Missing row or explicit OOS flags from Checkout — treat as zero (not "enough stock").
		const availability = match?.availability?.toLowerCase() ?? '';
		const isUnavailable =
			!match ||
			availability.includes('withoutstock') ||
			availability.includes('cannotbedelivered') ||
			availability.includes('unavailable');

		if (isUnavailable) {
			return { skuId, quantity: 0 };
		}

		const quantity = match.quantity;

		if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
			return { skuId, quantity: null };
		}

		// Só expõe estoque baixo quando o checkout não consegue atender o probe completo.
		if (quantity >= LOW_STOCK_THRESHOLD) {
			return { skuId, quantity: null };
		}

		return { skuId, quantity };
	});
}

export async function getCheckoutAvailableQuantity(skuId: string, sellerId: string): Promise<number | null> {
	const [row] = await getCheckoutAvailableQuantities([skuId], sellerId);
	return row?.quantity ?? null;
}
