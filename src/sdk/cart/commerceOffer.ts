import { priceTokenForSku } from './priceToken';

export interface CommerceSkuOffer {
	price: number;
	listPrice: number;
	priceToken: string | null;
	sellerId: string;
}

interface SearchSeller {
	sellerId?: string;
	commertialOffer?: {
		Price?: number;
		ListPrice?: number;
		PriceToken?: string | null;
	};
}

interface SearchItem {
	itemId?: string;
	sellers?: SearchSeller[];
}

/**
 * Busca o priceToken do SKU na conta de comércio (rewrite `/api/commerce-offer`).
 * A busca pública do domínio ainda assina o token na conta antiga.
 */
export async function fetchCommerceSkuOffer(skuId: string): Promise<CommerceSkuOffer | null> {
	const params = new URLSearchParams({
		query: `sku.id:${skuId}`,
		count: '1',
	});

	const response = await fetch(`/api/commerce-offer?${params.toString()}`);
	if (!response.ok) return null;

	const data = (await response.json()) as { products?: Array<{ items?: SearchItem[] }> };
	const items = data.products?.[0]?.items ?? [];
	const item = items.find((entry) => entry.itemId === skuId) ?? items[0];
	const seller = item?.sellers?.[0];
	const offer = seller?.commertialOffer;
	if (!offer || typeof offer.Price !== 'number') return null;

	return {
		price: offer.Price,
		listPrice: typeof offer.ListPrice === 'number' ? offer.ListPrice : offer.Price,
		priceToken: priceTokenForSku(offer.PriceToken, skuId),
		sellerId: seller?.sellerId || '1',
	};
}
