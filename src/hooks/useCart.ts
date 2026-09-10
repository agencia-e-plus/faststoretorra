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

/**
 * The cart store from `@faststore/sdk` persists on IndexedDB and re-hydrates on
 * create / `focus` / `visibilitychange`. A stale or empty IDB payload can overwrite
 * items the user just added.
 *
 * We must NOT call `createCartStore` again for `fs::cart`: the SDK singleton returns
 * the existing store but still attaches another `persisted` + `optimistic` layer.
 * That double sync is especially noisy on iOS (Safari fires visibility/focus often
 * when opening the minicart) and caused empty↔full flicker (Bag icon + ValidateCart loop).
 *
 * Use the core store (`cartStore_unstable`) and guard `set` so empty overwrites from
 * hydrate/sync are ignored without painting the empty state. User-initiated empties
 * are allowed via `allowEmpty` around mutations.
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

const torraCart: TorraCart = (globalScope.__torraCart ??= {
	lastUserCart: null,
	allowEmpty: false,
	guardInstalled: false,
});

// Ensure the core cart singleton exists before we patch it.
const cartStore = cartStore_unstable;

function installHydrationGuard() {
	if (torraCart.guardInstalled) return;

	const store = globalScope.faststore_sdk_stores?.get(CART_IDB_KEY);
	if (!store) return;

	const originalSet = store.set.bind(store);

	store.set = (value: CartProps) => {
		const { lastUserCart, allowEmpty } = torraCart;

		if (!allowEmpty && lastUserCart && lastUserCart.items.length > 0 && value.items.length === 0) {
			// Stale IDB hydrate/sync would wipe the cart. Ignore when memory is already
			// correct so we don't paint empty or re-trigger ValidateCart on every iOS focus.
			const current = store.read();
			if (current.items.length === 0) {
				originalSet(lastUserCart);
			}
			return;
		}

		originalSet(value);
	};

	torraCart.guardInstalled = true;
}

installHydrationGuard();

let quantityUpdateQueue: Promise<void> = Promise.resolve();

/** Records the cart the user just wrote, so a racing hydration cannot discard it. */
const withUserChange =
	<T extends (...args: any[]) => any>(fn: T) =>
	(...args: Parameters<T>): ReturnType<T> => {
		torraCart.allowEmpty = true;
		try {
			const result = fn(...args);
			torraCart.lastUserCart = cartStore.read() as CartProps;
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
	torraCart.allowEmpty = cart.items.length === 0;
	try {
		cartStore.set(cart);
		torraCart.lastUserCart = cart;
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

	const addCoupon = useCallback(
		async (code: string) => {
			const { id } = cart;

			if (!id) throw new Error('Cart ID is not available');

			await applyCoupon(id, code);
		},
		[cart, applyCoupon],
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
