import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { createCartStore, Cart as SDKCart, CartItem as SDKCartItem } from '@faststore/sdk';
import { storeUrl, cart as defaultCart, api } from '../../discovery.config';

export interface CartItemImage {
	url: string;
	alternateName: string;
}

export interface CartItemOffered {
	sku: string;
	name: string;
	unitMultiplier: number | null;
	gtin: string;
	image: CartItemImage[];
	brand: { name: string };

	isVariantOf: {
		productGroupID: string;
		name: string;
		skuVariants: {
			activeVariations: any | null;
			slugsMap: Record<string, string>;
			availableVariations: any | null;
		} | null;
	};

	additionalProperty: Array<{
		propertyID: string;
		name: string;
		value: any;
		valueReference: any;
	}>;
}

export interface CartItemProps extends SDKCartItem {
	quantity: number;
	price: number;
	listPrice: number;
	priceWithTaxes: number;
	listPriceWithTaxes: number;
	seller: { identifier: string };
	itemOffered: CartItemOffered;
}

export type StoreStatus = 'ERROR' | 'INFO' | 'WARNING';

export interface CartMessageFragment {
	text: string;
	status: StoreStatus;
}

export interface CartProps extends SDKCart<CartItemProps> {
	messages?: CartMessageFragment[];
	shouldSplitItem?: boolean;
}

const cartStore = createCartStore(defaultCart as CartProps);

export function useCart() {
	const cart = useSyncExternalStore(cartStore.subscribe, cartStore.read, cartStore.readInitial);

	const { getItem, addItem, updateItemQuantity, removeItem, emptyCart, inCart, isEmpty } = cartStore;

	const addCoupon = useCallback(
		async (code: string) => {
			const { id } = cart;
			const url = `${storeUrl}/api/checkout/pub/orderForm/${id}/coupons`;

			if (!id) throw new Error('Cart ID is not available');

			fetch(url, {
				method: 'POST',
				body: JSON.stringify({ text: code }),
				headers: {
					Accept: 'application/json',
					'Content-Type': 'application/json',
				},
			}).catch((error) => console.log('Erro', error));
		},
		[cart],
	);

	const state = useMemo(() => {
		const [total, subtotal, discounts] = cart.items.reduce(
			(acc, item) => {
				const [total, subtotal, discounts] = acc;
				const { listPrice, price, quantity } = item;

				return [
					// formatting trick
					total + listPrice * quantity,
					subtotal + price * quantity,
					discounts + (price - listPrice) * quantity,
				];
			},
			[0, 0, 0],
		);

		return {
			...cart,
			loading: !cart, // Does not work
			addCoupon,
			getItem,
			addItem,
			updateItemQuantity,
			removeItem,
			emptyCart,
			inCart,
			isEmpty,
			total,
			discounts,
			subtotal,
		};
	}, [cart]);

	console.log({ state });

	return state;
}
