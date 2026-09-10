import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { Cart as SDKCart, CartItem as SDKCartItem } from '@faststore/sdk';
import { cartStore_unstable } from '@faststore/core/experimental';
import { Product, LOW_STOCK_THRESHOLD, getProductPricing, getProductSizes } from '../sdk/vtex/product';
import { buildCartWithQuantity, validateCartWithPlatform } from '../sdk/cart/validateCart';
import { useApplyOrderFormCoupon } from './useMasterdataCoupons';
import { useStockLimitsStore } from './useStockLimitsStore';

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
	availableQuantity?: number;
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

const CART_IDB_KEY = 'fs::cart';
const LAST_CART_STORAGE_KEY = 'torra::lastCart';

/**
 * The cart store from `@faststore/sdk` persists on IndexedDB and re-hydrates on
 * create / `focus` / `visibilitychange`. A stale or empty IDB payload can overwrite
 * items the user just added.
 *
 * On refresh the in-memory `lastUserCart` is gone, so a ValidateCart that returns
 * an empty orderForm would persist empty to IDB. Keep the last non-empty cart in
 * sessionStorage and ignore empty overwrites unless the user cleared the bag.
 */
interface TorraCart {
	lastUserCart: CartProps | null;
	allowEmpty: boolean;
	guardInstalled: boolean;
}

const globalScope = globalThis as typeof globalThis & {
	__torraCart?: TorraCart;
	faststore_sdk_stores?: Map<
		string,
		{
			set: (val: CartProps) => void;
			read: () => CartProps;
		}
	>;
};

const itemCount = (cart?: CartProps | null) => cart?.items?.length ?? 0;

const readStoredCart = (): CartProps | null => {
	if (typeof window === 'undefined') return null;

	try {
		const raw = window.sessionStorage.getItem(LAST_CART_STORAGE_KEY);
		if (!raw) return null;

		const parsed = JSON.parse(raw) as CartProps;
		return itemCount(parsed) > 0 ? parsed : null;
	} catch {
		return null;
	}
};

const writeStoredCart = (cart: CartProps | null) => {
	if (typeof window === 'undefined') return;

	try {
		if (!cart || itemCount(cart) === 0) {
			window.sessionStorage.removeItem(LAST_CART_STORAGE_KEY);
			return;
		}

		window.sessionStorage.setItem(LAST_CART_STORAGE_KEY, JSON.stringify(cart));
	} catch {
		/* private mode / quota */
	}
};

const rememberCart = (cart: CartProps) => {
	torraCart.lastUserCart = cart;
	writeStoredCart(cart);
};

const torraCart: TorraCart = (globalScope.__torraCart ??= {
	lastUserCart: null,
	allowEmpty: false,
	guardInstalled: false,
});

if (!torraCart.lastUserCart) {
	torraCart.lastUserCart = readStoredCart();
}

// Ensure the core cart singleton exists before we patch it.
const cartStore = cartStore_unstable;

function installHydrationGuard(attempt = 0) {
	if (torraCart.guardInstalled) return;

	const store = globalScope.faststore_sdk_stores?.get(CART_IDB_KEY);
	if (!store) {
		if (typeof window !== 'undefined' && attempt < 40) {
			window.setTimeout(() => installHydrationGuard(attempt + 1), 50);
		}
		return;
	}

	const originalSet = store.set.bind(store);

	store.set = (value: CartProps) => {
		const incomingEmpty = itemCount(value) === 0;
		const remembered = torraCart.lastUserCart;

		if (!torraCart.allowEmpty && incomingEmpty && itemCount(remembered) > 0) {
			if (itemCount(store.read()) === 0) {
				originalSet(remembered as CartProps);
			}
			return;
		}

		originalSet(value);

		if (itemCount(value) > 0) {
			rememberCart(value);
			return;
		}

		if (torraCart.allowEmpty) {
			torraCart.lastUserCart = value;
			writeStoredCart(null);
		}
	};

	torraCart.guardInstalled = true;

	if (itemCount(store.read()) === 0 && itemCount(torraCart.lastUserCart) > 0) {
		originalSet(torraCart.lastUserCart as CartProps);
	}
}

installHydrationGuard();

let quantityUpdateQueue: Promise<void> = Promise.resolve();

const sameCartItem = (left: CartItemProps, right: CartItemProps) =>
	left.id === right.id ||
	(left.itemOffered?.sku === right.itemOffered?.sku && left.seller?.identifier === right.seller?.identifier);

const mergeCartSnapshot = (current: CartProps, incoming: CartProps): CartProps => ({
	...incoming,
	items: incoming.items.map((item) => {
		const previous = current.items.find((candidate) => sameCartItem(candidate, item));
		if (!previous) return item;

		return {
			...previous,
			...item,
			itemOffered: {
				...previous.itemOffered,
				...item.itemOffered,
				isVariantOf: item.itemOffered?.isVariantOf ?? previous.itemOffered?.isVariantOf,
			},
			availableQuantity: item.availableQuantity ?? previous.availableQuantity,
		};
	}),
});

/** Records the cart the user just wrote, so a racing hydration cannot discard it. */
const withUserChange =
	<T extends (...args: any[]) => any>(fn: T) =>
	(...args: Parameters<T>): ReturnType<T> => {
		torraCart.allowEmpty = true;
		try {
			const result = fn(...args);
			const next = cartStore.read() as CartProps;
			if (itemCount(next) > 0) {
				rememberCart(next);
			} else {
				torraCart.lastUserCart = next;
				writeStoredCart(null);
			}
			return result;
		} finally {
			torraCart.allowEmpty = false;
		}
	};

const cartMutations = {
	addItem: withUserChange(cartStore.addItem),
	updateItemQuantity: withUserChange(cartStore.updateItemQuantity),
	removeItem: withUserChange(cartStore.removeItem),
	emptyCart: withUserChange(cartStore.emptyCart),
};

function setCartSnapshot(cart: CartProps) {
	const merged = mergeCartSnapshot(cartStore.read() as CartProps, cart);
	torraCart.allowEmpty = itemCount(merged) === 0;
	try {
		cartStore.set(merged);
		if (itemCount(merged) > 0) {
			rememberCart(merged);
		} else {
			torraCart.lastUserCart = merged;
			writeStoredCart(null);
		}
	} finally {
		torraCart.allowEmpty = false;
	}
}

export const parseProduct = (product: Product, selectedSkuId: string, availableQuantity?: number) => {
	const { listPrice, price, defaultOffer } = getProductPricing(product);
	const { isVariantOf, image, brand, additionalProperty, gtin } = product;
	const sizes = getProductSizes(product);
	const foundSize = sizes.find((size) => size.skuId === selectedSkuId) ?? sizes[0];
	const resolvedQuantity =
		typeof availableQuantity === 'number' && availableQuantity < LOW_STOCK_THRESHOLD
			? availableQuantity
			: undefined;

	const cartItem: Omit<CartItemProps, 'id'> = {
		quantity: 1,
		price,
		listPrice,
		priceWithTaxes: defaultOffer?.priceWithTaxes ?? price,
		listPriceWithTaxes: defaultOffer?.listPriceWithTaxes ?? listPrice,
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
		availableQuantity: resolvedQuantity,
	};

	return cartItem;
};

export function useCart() {
	const cart = useSyncExternalStore(cartStore.subscribe, cartStore.read, cartStore.readInitial) as CartProps;

	const { getItem, inCart, isEmpty } = cartStore;

	const { addItem: coreAddItem, updateItemQuantity, removeItem, emptyCart } = cartMutations;
	const { applyCoupon } = useApplyOrderFormCoupon();

	const syncCartWithPlatform = useCallback(async () => {
		const current = cartStore.read() as CartProps;
		if (current.items.length === 0) return current;

		try {
			const confirmed = await validateCartWithPlatform(current);
			if (confirmed.items.length > 0) {
				setCartSnapshot(confirmed);
				return confirmed;
			}
		} catch (error) {
			console.error(error);
		}

		return current;
	}, []);

	const addCoupon = useCallback(
		async (code: string) => {
			const synced = await syncCartWithPlatform();
			const { id } = synced;

			if (!id) throw new Error('Cart ID is not available');

			await applyCoupon(id, code);
		},
		[applyCoupon, syncCartWithPlatform],
	);

	const addItem = useCallback(
		(product: Product, selectedSkuId: string, availableQuantity?: number) => {
			const cartItem = parseProduct(product, selectedSkuId, availableQuantity);
			const sellerId = cartItem.seller.identifier;
			const max = cartItem.availableQuantity;

			if (typeof max === 'number') {
				useStockLimitsStore.getState().setLimit(selectedSkuId, sellerId, max);
			}

			const current = cartStore.read() as CartProps;
			const existing = current.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			);
			const limit = useStockLimitsStore.getState().getLimit(selectedSkuId, sellerId);

			if (existing && limit != null && existing.quantity >= limit) {
				return;
			}

			coreAddItem(cartItem);
		},
		[coreAddItem],
	);

	const updateItemQuantityConfirmed = useCallback(async (id: string, quantity: number) => {
		const run = async () => {
			const current = cartStore.read() as CartProps;
			const proposed = buildCartWithQuantity(current, id, quantity);

			let confirmed: CartProps;
			try {
				confirmed = await validateCartWithPlatform(proposed);
			} catch (error) {
				console.error(error);
				return;
			}

			if (confirmed.items.length === 0 && proposed.items.length > 0) {
				confirmed = proposed;
			}

			const proposedItem = proposed.items.find((item) => item.id === id);
			const confirmedItem = confirmed.items.find(
				(item) =>
					item.id === id ||
					(proposedItem != null &&
						item.itemOffered.sku === proposedItem.itemOffered.sku &&
						item.seller.identifier === proposedItem.seller.identifier),
			);

			if (proposedItem && confirmedItem && confirmedItem.quantity < proposedItem.quantity) {
				useStockLimitsStore
					.getState()
					.tightenLimit(
						confirmedItem.itemOffered.sku,
						confirmedItem.seller.identifier,
						confirmedItem.quantity,
					);
			}

			const limits = useStockLimitsStore.getState();
			setCartSnapshot({
				...confirmed,
				items: confirmed.items.map((item) => ({
					...item,
					availableQuantity:
						limits.getLimit(item.itemOffered.sku, item.seller.identifier) ?? item.availableQuantity,
				})),
			});
		};

		const next = quantityUpdateQueue.then(run, run);
		quantityUpdateQueue = next.then(
			() => undefined,
			() => undefined,
		);
		await next;
	}, []);

	const removeItemConfirmed = useCallback(
		async (id: string) => {
			await updateItemQuantityConfirmed(id, 0);
		},
		[updateItemQuantityConfirmed],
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
			syncCartWithPlatform,
			getItem,
			addItem,
			updateItemQuantity,
			updateItemQuantityConfirmed,
			removeItem,
			removeItemConfirmed,
			emptyCart,
			inCart,
			isEmpty,
			total,
			discounts,
			subtotal,
		};
	}, [
		cart,
		addCoupon,
		syncCartWithPlatform,
		getItem,
		addItem,
		updateItemQuantity,
		updateItemQuantityConfirmed,
		removeItem,
		removeItemConfirmed,
		emptyCart,
		inCart,
		isEmpty,
	]);

	return state;
}
