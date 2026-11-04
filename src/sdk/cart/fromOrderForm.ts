import { ORDER_FORM_SNAPSHOT_QUERY } from '../../queries/vtex/coupon';
import type { OrderFormItem, OrderFormSnapshot } from '../vtex/checkout/coupon';
import type { CartItemOffered, CartItemProps, CartProps } from '../../hooks/useCart';
import { getItemId } from './validateCart';

function slugMapFromDetailUrl(detailUrl: string | null, sku: string): Record<string, string> {
	if (!detailUrl) return {};

	const path = detailUrl.replace(/^\//, '').replace(/\/p\/?$/, '');
	if (!path) return {};

	return { [sku]: path };
}

function sameSkuSeller(left: CartItemProps, item: OrderFormItem) {
	return left.itemOffered?.sku === item.sku && left.seller?.identifier === item.seller;
}

/**
 * Checkout snapshots can briefly return list-only prices while the PDP / validateCart
 * already had remarcação (listPrice > price). Keep the lower selling price when the
 * list price matches so the minicart doesn't jump back to the full "De" value.
 */
function resolveCartPrices(item: OrderFormItem, previous?: CartItemProps) {
	let price = item.price;
	let listPrice = item.listPrice > 0 ? item.listPrice : (previous?.listPrice ?? item.price);

	if (
		previous &&
		previous.listPrice > previous.price + 0.001 &&
		price >= listPrice - 0.001 &&
		Math.abs(listPrice - previous.listPrice) < 0.02
	) {
		price = previous.price;
		listPrice = previous.listPrice;
	}

	return { price, listPrice };
}

function toCartItem(item: OrderFormItem, previous?: CartItemProps): CartItemProps {
	const seller = { identifier: item.seller };
	const previousOffered = previous?.itemOffered;
	const image = item.imageUrl
		? [{ url: item.imageUrl, alternateName: item.name ?? item.skuName ?? '' }]
		: (previousOffered?.image ?? []);
	const { price, listPrice } = resolveCartPrices(item, previous);

	const itemOffered: CartItemOffered = {
		sku: item.sku,
		name: item.skuName ?? item.name ?? '',
		unitMultiplier: previousOffered?.unitMultiplier ?? 1,
		gtin: previousOffered?.gtin ?? '',
		image,
		brand: { name: item.brandName ?? previousOffered?.brand?.name ?? '' },
		additionalProperty: previousOffered?.additionalProperty ?? [],
		categories: item.categories?.length ? item.categories : previousOffered?.categories,
		// Carrinhos antigos guardaram `isVariantOf.name` com o tamanho — o nome limpo do orderForm corrige.
		isVariantOf: previousOffered?.isVariantOf
			? { ...previousOffered.isVariantOf, name: item.productName ?? previousOffered.isVariantOf.name }
			: {
					productGroupID: item.productId ?? '',
					name: item.productName ?? item.name ?? '',
					skuVariants: {
						activeVariations: null,
						slugsMap: slugMapFromDetailUrl(item.detailUrl, item.sku),
						availableVariations: null,
					},
				},
	};

	return {
		id: getItemId({ itemOffered, seller, price }),
		quantity: item.quantity,
		price,
		listPrice,
		priceWithTaxes: previous?.priceWithTaxes ?? price,
		listPriceWithTaxes: previous?.listPriceWithTaxes ?? listPrice,
		priceToken: previous?.priceToken,
		seller,
		itemOffered,
		// Never carry PDP/catalog caps into the persisted cart — they stick in
		// IndexedDB (`fs::cart`) and falsely lock the minicart quantity selector.
	};
}

/**
 * VTEX splits one SKU into several orderForm lines when a promotion can't spread evenly across
 * units (e.g. "Leve 3 Pague 2": 1 × 19,99 + 2 × 20,00). The FastStore `validateCart` resolver
 * joins those lines back into one (weighted average price), so we must do the same — otherwise
 * the store flips between 1 and 2 lines sharing the same item id, and React renders a ghost row.
 */
function joinSplitItems(items: OrderFormItem[]): OrderFormItem[] {
	const joined = new Map<string, OrderFormItem>();

	for (const item of items) {
		const key = `${item.sku}::${item.seller}`;
		const existing = joined.get(key);

		if (!existing) {
			joined.set(key, { ...item });
			continue;
		}

		const quantity = existing.quantity + item.quantity;

		joined.set(key, {
			...existing,
			quantity,
			price: (existing.price * existing.quantity + item.price * item.quantity) / quantity,
			listPrice: (existing.listPrice * existing.quantity + item.listPrice * item.quantity) / quantity,
		});
	}

	return Array.from(joined.values());
}

/** Prefer the hint that still carries remarcação (lower selling price for the same list). */
function pickPriceHint(left?: CartItemProps, right?: CartItemProps): CartItemProps | undefined {
	if (!left) return right;
	if (!right) return left;
	if (left.price <= right.price) return left;
	return right;
}

export function snapshotToCart(snapshot: OrderFormSnapshot, current: CartProps, hint?: CartProps): CartProps {
	return {
		...current,
		id: snapshot.orderFormId,
		items: joinSplitItems(snapshot.items).map((item) => {
			const previous = pickPriceHint(
				current.items.find((candidate) => sameSkuSeller(candidate, item)),
				hint?.items.find((candidate) => sameSkuSeller(candidate, item)),
			);
			return toCartItem(item, previous);
		}),
	};
}

export async function fetchOrderFormSnapshot(orderFormId: string): Promise<OrderFormSnapshot | null> {
	const operation = ORDER_FORM_SNAPSHOT_QUERY as unknown as {
		__meta__: { operationName: string; operationHash: string };
	};
	const { operationName, operationHash } = operation.__meta__;
	const params = new URLSearchParams({ operationName, operationHash });

	const response = await fetch(`/api/graphql?${params.toString()}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			operationName,
			operationHash,
			variables: { orderFormId },
		}),
	});

	if (!response.ok) {
		throw new Error(`Failed to fetch orderForm snapshot (${response.status})`);
	}

	const json = (await response.json()) as {
		data?: { orderFormSnapshot?: OrderFormSnapshot | null };
		errors?: Array<{ message?: string }>;
	};

	if (json.errors?.length) {
		throw new Error(json.errors[0]?.message ?? 'Failed to fetch orderForm snapshot');
	}

	return json.data?.orderFormSnapshot ?? null;
}
