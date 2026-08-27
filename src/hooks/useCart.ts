import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { createCartStore, Cart as SDKCart, CartItem as SDKCartItem } from '@faststore/sdk';
import { storeUrl, cart as defaultCart } from '../../discovery.config';
import { Product, getProductPricing, getProductSizes } from '../sdk/vtex/product';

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

/**
 * The cart store from `@faststore/sdk` persists the cart on IndexedDB and hydrates it
 * asynchronously (on creation, and again on `focus`/`visibilitychange`). That hydration
 * overwrites whatever is in memory with the persisted value - or with the (empty) default
 * cart when there is nothing persisted yet.
 *
 * Because of that, an item added by the user could be silently wiped right after being
 * added (the minicart opened, showed the item and then went back to "Sua sacola está vazia!"):
 * either because the first hydration resolved after the click, or because a second
 * evaluation of this module attached another hydration to the same (globally cached) store,
 * racing with the write of the item that was just added.
 *
 * `onValidateCart` below is called by the SDK on every change to the store and can return a
 * cart to be re-applied. We use it to accept every change made by the user and to reject
 * hydrations that would drop the items the user just added.
 */
let lastUserCart: CartProps | null = null;
let isUserChange = false;

const onValidateCart = async (value: CartProps): Promise<CartProps | null> => {
	if (isUserChange) {
		isUserChange = false;
		lastUserCart = value;

		return null;
	}

	// Change came from the persistence layer (hydration/refocus sync).
	if (lastUserCart && lastUserCart.items.length > 0 && value.items.length === 0) {
		return lastUserCart;
	}

	lastUserCart = value;

	return null;
};

const globalScope = globalThis as typeof globalThis & {
	__torraCartStore?: ReturnType<typeof createCartStore<CartProps>>;
};

// Guarantees a single store instance (and therefore a single persistence layer) even if this
// module ends up evaluated more than once by the bundler.
const cartStore =
	globalScope.__torraCartStore ??
	(globalScope.__torraCartStore = createCartStore<CartProps>(defaultCart, onValidateCart));

/** Flags the next store change as user initiated, so `onValidateCart` keeps it as is. */
const withUserChange =
	<T extends (...args: any[]) => any>(fn: T) =>
	(...args: Parameters<T>): ReturnType<T> => {
		isUserChange = true;

		try {
			return fn(...args);
		} catch (error) {
			isUserChange = false;
			throw error;
		}
	};

const cartMutations = {
	addItem: withUserChange(cartStore.addItem),
	updateItemQuantity: withUserChange(cartStore.updateItemQuantity),
	removeItem: withUserChange(cartStore.removeItem),
	emptyCart: withUserChange(cartStore.emptyCart),
};

export const parseProduct = (product: Product, selectedSkuId: string) => {
	const { listPrice, price, defaultOffer } = getProductPricing(product);
	const { isVariantOf, image, brand, additionalProperty, gtin, name } = product;
	const sizes = getProductSizes(product);
	const foundSize = sizes.find((size) => size.skuId === selectedSkuId) ?? sizes[0];

	const cartItem: CartItemProps = {
		id: selectedSkuId,
		quantity: 1,
		price,
		listPrice,
		seller: {
			identifier: defaultOffer?.seller?.identifier ?? '1',
		},
		itemOffered: {
			name: foundSize.size,
			sku: selectedSkuId,
			unitMultiplier: 1,
			image,
			brand,
			additionalProperty,
			isVariantOf,
			gtin,
		},
	};

	return cartItem;
};

export function useCart() {
	const cart = useSyncExternalStore(cartStore.subscribe, cartStore.read, cartStore.readInitial);

	const { getItem, inCart, isEmpty } = cartStore;

	const { addItem: coreAddItem, updateItemQuantity, removeItem, emptyCart } = cartMutations;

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

	const addItem = useCallback(
		(product: Product, selectedSkuId: string) => {
			const cartItem = parseProduct(product, selectedSkuId);
			coreAddItem(cartItem);
		},
		[coreAddItem],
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

	return state;
}
