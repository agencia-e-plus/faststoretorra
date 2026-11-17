import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react';
import { Cart as SDKCart, CartItem as SDKCartItem } from '@faststore/sdk';
import { cartStore_unstable } from '@faststore/core/experimental';
import { Product, LOW_STOCK_THRESHOLD, getProductPricing, getProductSizes } from '../sdk/vtex/product';
import { buildCartWithQuantity, getItemId, validateCartWithPlatform } from '../sdk/cart/validateCart';
import { fetchOrderFormSnapshot, snapshotToCart } from '../sdk/cart/fromOrderForm';
import type { OrderFormSnapshot } from '../sdk/vtex/checkout/coupon';
import { useApplyOrderFormCoupon } from './useMasterdataCoupons';
import { useOrderFormTotalsStore } from './useOrderFormTotalsStore';
import { useStockLimitsStore } from './useStockLimitsStore';
import { useWishlist } from './useWishlist';
import { type AddToCartAnalyticsContext, sendAddToCartEvent, sendCartItemDeltaEvent } from '../sdk/analytics';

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
	/** Categorias do produto (orderForm), para os eventos de carrinho. */
	categories?: string[];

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
	/** JWT do Pricing Fallback. O validateCart devolve o campo mesmo quando a feature está desligada. */
	priceToken?: string | null;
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
const STALE_LOCAL_CART_KEY = 'torra::lastCart';

const globalScope = globalThis as typeof globalThis & {
	__torraCartVtex?: {
		applyingAuthoritative: boolean;
		guardInstalled: boolean;
		pulledForId: string | null;
	};
	faststore_sdk_stores?: Map<
		string,
		{
			set: (val: CartProps) => void;
			read: () => CartProps;
		}
	>;
};

const torraCart = (globalScope.__torraCartVtex ??= {
	applyingAuthoritative: false,
	guardInstalled: false,
	pulledForId: null,
});

const cartStore = cartStore_unstable;
const itemCount = (cart?: CartProps | null) => cart?.items?.length ?? 0;

const applyTotals = (snapshot: Pick<OrderFormSnapshot, 'coupon' | 'discounts' | 'itemsTotal'> | null) => {
	const store = useOrderFormTotalsStore.getState();

	if (!snapshot) {
		store.clearTotals();
		return;
	}

	store.setTotals({
		coupon: snapshot.coupon,
		discounts: snapshot.discounts,
		itemsTotal: snapshot.itemsTotal,
	});
};

const applyAuthoritativeCart = (
	cart: CartProps,
	snapshot: Pick<OrderFormSnapshot, 'coupon' | 'discounts' | 'itemsTotal'> | null,
) => {
	torraCart.applyingAuthoritative = true;
	try {
		cartStore.set(cart);
		applyTotals(snapshot);
	} finally {
		torraCart.applyingAuthoritative = false;
	}
};

/**
 * The FastStore SDK still validates on every set and can write an empty cart.
 * Empty bags are accepted only from a VTEX GET snapshot.
 */
function installVtexGuard(attempt = 0) {
	if (torraCart.guardInstalled) return;

	const store = globalScope.faststore_sdk_stores?.get(CART_IDB_KEY);
	if (!store) {
		if (typeof window !== 'undefined' && attempt < 40) {
			window.setTimeout(() => installVtexGuard(attempt + 1), 50);
		}
		return;
	}

	const originalSet = store.set.bind(store);

	store.set = (value: CartProps) => {
		if (itemCount(value) === 0 && !torraCart.applyingAuthoritative) {
			const current = store.read();

			// validateCart on an empty bag mints a new orderForm id. Applying
			// that id retriggers validate → infinite empty orderForms.
			if (itemCount(current) === 0) {
				return;
			}

			if (current.id && torraCart.pulledForId !== current.id) {
				void pullFromVtex(current.id).catch((error) => console.error(error));
			}
			return;
		}

		originalSet(value);
	};

	torraCart.guardInstalled = true;
}

let pullInFlight: Promise<CartProps> | null = null;

/**
 * @param hint carrinho proposto/validado — linhas recém-adicionadas ainda não estão no store,
 * então herdam dele os dados do produto (`isVariantOf`, imagens) em vez do nome cru do orderForm.
 */
async function pullFromVtex(orderFormId: string, hint?: CartProps): Promise<CartProps> {
	if (pullInFlight) {
		await pullInFlight;
	}

	const run = (async () => {
		const current = cartStore.read() as CartProps;
		const snapshot = await fetchOrderFormSnapshot(orderFormId);
		torraCart.pulledForId = snapshot?.orderFormId || orderFormId;

		if (!snapshot || snapshot.items.length === 0) {
			if (itemCount(current) === 0) {
				return current;
			}

			const empty = { ...current, id: current.id || orderFormId, items: [] };
			applyAuthoritativeCart(empty, snapshot ?? { coupon: null, discounts: 0, itemsTotal: 0 });
			return empty;
		}

		const next = snapshotToCart(snapshot, current, hint);
		applyAuthoritativeCart(next, snapshot);
		return next;
	})();

	pullInFlight = run;
	void run.finally(() => {
		if (pullInFlight === run) pullInFlight = null;
	});

	return run;
}

function ensurePulledFromVtex(orderFormId?: string) {
	if (!orderFormId || torraCart.pulledForId === orderFormId) return;
	if (itemCount(cartStore.read() as CartProps) === 0) return;

	torraCart.pulledForId = orderFormId;
	void pullFromVtex(orderFormId).catch((error) => {
		torraCart.pulledForId = null;
		console.error(error);
	});
}

if (typeof window !== 'undefined') {
	try {
		window.sessionStorage.removeItem(STALE_LOCAL_CART_KEY);
	} catch {
		/* private mode */
	}

	installVtexGuard();
	ensurePulledFromVtex((cartStore.read() as CartProps).id);
	cartStore.subscribe(() => {
		ensurePulledFromVtex((cartStore.read() as CartProps).id);
	});
}

let mutationQueue: Promise<void> = Promise.resolve();

const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
	const next = mutationQueue.then(fn, fn);
	mutationQueue = next.then(
		() => undefined,
		() => undefined,
	);
	return next;
};

const sameCartItem = (left: CartItemProps, right: Pick<CartItemProps, 'id' | 'itemOffered' | 'seller'>) =>
	left.id === right.id ||
	(left.itemOffered?.sku === right.itemOffered?.sku && left.seller?.identifier === right.seller?.identifier);

type CommitResult = {
	cart: CartProps;
	/** validateCart response — use this (not a GET pull) to decide stock shortfalls. */
	platformCart: CartProps;
};

/**
 * After validateCart, a GET snapshot can briefly lag behind. Prefer the quantities
 * validateCart just confirmed so we don't regress 2→1 and falsely tighten the UI cap.
 */
const liftStalePullQuantities = (pulled: CartProps, validated: CartProps): CartProps => {
	let changed = false;
	const items = pulled.items.map((item) => {
		const match = validated.items.find((candidate) => sameCartItem(candidate, item));
		if (!match || match.quantity <= item.quantity) return item;
		changed = true;
		return { ...item, quantity: match.quantity };
	});

	return changed ? { ...pulled, items } : pulled;
};

async function commitProposed(proposed: CartProps): Promise<CommitResult> {
	useOrderFormTotalsStore.getState().setSyncing(true);

	try {
		let validated = await validateCartWithPlatform(proposed);
		const current = cartStore.read() as CartProps;

		// On the first add, VTEX can create an empty orderForm before processing
		// the proposed item. Retry against that new orderForm so the first click
		// is not lost.
		if (proposed.items.length > 0 && !proposed.id && validated.items.length === 0 && validated.id) {
			validated = await validateCartWithPlatform({ ...proposed, id: validated.id });
		}

		if (proposed.items.length > 0 && validated.items.length === 0) {
			return { cart: current, platformCart: validated };
		}

		if (validated.items.length > 0) {
			if (validated.id) {
				try {
					// Prefer validateCart prices as hint — they use sellingPrice and keep
					// remarcação when a raw orderForm snapshot briefly returns list-only.
					const hint = {
						...proposed,
						items: validated.items.length > 0 ? validated.items : proposed.items,
					};
					const fromVtex = await pullFromVtex(validated.id, hint);
					if (fromVtex.items.length > 0) {
						const cart = liftStalePullQuantities(fromVtex, validated);
						if (cart !== fromVtex) {
							// Quantity-only lift — keep totals already applied by pullFromVtex.
							torraCart.applyingAuthoritative = true;
							try {
								cartStore.set(cart);
							} finally {
								torraCart.applyingAuthoritative = false;
							}
						}
						return { cart, platformCart: validated };
					}
				} catch (error) {
					console.error(error);
				}
			}

			applyAuthoritativeCart(validated, null);
			return { cart: validated, platformCart: validated };
		}

		if (validated.id) {
			try {
				const cart = await pullFromVtex(validated.id);
				return { cart, platformCart: validated };
			} catch (error) {
				console.error(error);
			}
		}

		applyAuthoritativeCart(validated, null);
		return { cart: validated, platformCart: validated };
	} finally {
		useOrderFormTotalsStore.getState().setSyncing(false);
	}
}

const withAddedItem = (cart: CartProps, item: Omit<CartItemProps, 'id'>): CartProps => {
	const existing = cart.items.find(
		(candidate) =>
			candidate.itemOffered.sku === item.itemOffered.sku &&
			candidate.seller.identifier === item.seller.identifier,
	);

	if (existing) {
		return {
			...cart,
			items: cart.items.map((candidate) =>
				sameCartItem(candidate, existing)
					? { ...candidate, quantity: candidate.quantity + item.quantity }
					: candidate,
			),
		};
	}

	return {
		...cart,
		items: [...cart.items, { ...item, id: getItemId(item) }],
	};
};

/** Low-stock tip cap for the session store — never written onto the IDB cart item. */
export const resolveSessionStockCap = (availableQuantity?: number) =>
	typeof availableQuantity === 'number' && availableQuantity < LOW_STOCK_THRESHOLD
		? availableQuantity
		: undefined;

export const parseProduct = (product: Product, selectedSkuId: string, _availableQuantity?: number) => {
	const { listPrice, price, defaultOffer } = getProductPricing(product);
	const { isVariantOf, image, brand, additionalProperty, gtin } = product;
	const sizes = getProductSizes(product);
	const foundSize = sizes.find((size) => size.skuId === selectedSkuId) ?? sizes[0];

	const cartItem: Omit<CartItemProps, 'id'> = {
		quantity: 1,
		price,
		listPrice,
		priceWithTaxes: defaultOffer?.priceWithTaxes ?? price,
		listPriceWithTaxes: defaultOffer?.listPriceWithTaxes ?? listPrice,
		priceToken: defaultOffer?.priceToken ?? null,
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
	const cart = useSyncExternalStore(cartStore.subscribe, cartStore.read, cartStore.readInitial) as CartProps;
	const isSyncing = useOrderFormTotalsStore((state) => state.isSyncing);

	const { getItem, inCart, isEmpty } = cartStore;
	const { applyCoupon } = useApplyOrderFormCoupon();
	const wishlist = useWishlist();

	const hydrateFromVtex = useCallback(async () => {
		return enqueue(async () => {
			const current = cartStore.read() as CartProps;
			if (!current.id) return current;

			useOrderFormTotalsStore.getState().setSyncing(true);
			try {
				return await pullFromVtex(current.id);
			} finally {
				useOrderFormTotalsStore.getState().setSyncing(false);
			}
		});
	}, []);

	// Logged-in shoppers: whatever goes into the cart also lands in the wishlist.
	// Fire-and-forget so a wishlist failure never blocks add-to-cart.
	const { isLoggedIn, items: wishlistItems, addItem: addWishlistItem, refetch: refetchWishlist } = wishlist;
	const autoFavorite = useCallback(
		(product: Product) => {
			const productId = product.isVariantOf?.productGroupID;
			const skuId = product.sku;
			if (!isLoggedIn || !productId || !skuId) return;
			if (wishlistItems.some((item) => item.productId === productId && item.skuId === skuId)) return;

			addWishlistItem({ productId, skuId })
				.then(() => refetchWishlist())
				.catch(() => undefined);
		},
		[isLoggedIn, wishlistItems, addWishlistItem, refetchWishlist],
	);
	const autoFavoriteRef = useRef(autoFavorite);
	autoFavoriteRef.current = autoFavorite;

	const addItem = useCallback(
		async (
			product: Product,
			selectedSkuId: string,
			availableQuantity?: number,
			analytics?: AddToCartAnalyticsContext,
		) => {
			const current = cartStore.read() as CartProps;

			// Checkout / catalog reported zero — never open a cart line for this SKU.
			if (availableQuantity === 0) {
				return current;
			}

			const cartItem = parseProduct(product, selectedSkuId, availableQuantity);
			const sellerId = cartItem.seller.identifier;
			const sessionCap = resolveSessionStockCap(availableQuantity);

			if (typeof sessionCap === 'number') {
				useStockLimitsStore.getState().setLimit(selectedSkuId, sellerId, sessionCap);
			}

			const existing = current.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			);
			const limit = useStockLimitsStore.getState().getLimit(selectedSkuId, sellerId);

			// Blocks first add when limit is 0, and further adds when already at/above cap.
			if (limit != null && (existing?.quantity ?? 0) >= limit) {
				return current;
			}

			const quantityBefore = existing?.quantity ?? 0;
			const proposedQty = quantityBefore + cartItem.quantity;

			const { cart: result, platformCart } = await enqueue(() =>
				commitProposed(withAddedItem(cartStore.read() as CartProps, cartItem)),
			);

			const confirmedItem = result.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			);
			const platformItem = platformCart.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			);
			const quantityAdded = (confirmedItem?.quantity ?? 0) - quantityBefore;
			const platformQty = platformItem?.quantity;

			// validateCart refused the SKU — keep local cart as-is and lock the session cap.
			if (platformQty == null || platformQty <= 0) {
				useStockLimitsStore.getState().tightenLimit(selectedSkuId, sellerId, 0);
				return result;
			}

			if (platformQty < proposedQty) {
				useStockLimitsStore.getState().tightenLimit(selectedSkuId, sellerId, platformQty);
			} else {
				useStockLimitsStore.getState().clearLimitWhenExceeded(selectedSkuId, sellerId, platformQty);
			}

			if (quantityAdded > 0) {
				sendAddToCartEvent({
					product,
					selectedSkuId,
					quantity: quantityAdded,
					...analytics,
				});
				autoFavoriteRef.current(product);
			}

			return result;
		},
		[],
	);

	const updateItemQuantity = useCallback(async (id: string, quantity: number) => {
		return enqueue(async () => {
			const current = cartStore.read() as CartProps;
			const existingItem = current.items.find((item) => item.id === id);
			const quantityBefore = existingItem?.quantity ?? 0;
			const proposed = buildCartWithQuantity(current, id, quantity);
			const { cart: confirmed, platformCart } = await commitProposed(proposed);

			const proposedItem = proposed.items.find((item) => item.id === id);
			const confirmedItem = confirmed.items.find((item) =>
				proposedItem ? sameCartItem(item, proposedItem) : item.id === id,
			);
			const platformItem = platformCart.items.find((item) =>
				proposedItem ? sameCartItem(item, proposedItem) : item.id === id,
			);

			const quantityAfter = confirmedItem?.quantity ?? 0;
			const delta = quantityAfter - quantityBefore;
			const analyticsItem = delta > 0 ? confirmedItem : existingItem;

			if (delta !== 0 && analyticsItem) {
				sendCartItemDeltaEvent({ item: analyticsItem, delta });
			}

			// Cap only when validateCart itself refused the increase — not when a
			// lagging orderForm GET temporarily shows the old quantity.
			if (proposedItem && platformItem && platformItem.quantity < proposedItem.quantity) {
				useStockLimitsStore
					.getState()
					.tightenLimit(
						platformItem.itemOffered.sku,
						platformItem.seller.identifier,
						platformItem.quantity,
					);
			} else if (platformItem) {
				useStockLimitsStore
					.getState()
					.clearLimitWhenExceeded(
						platformItem.itemOffered.sku,
						platformItem.seller.identifier,
						platformItem.quantity,
					);
			}

			return confirmed;
		});
	}, []);

	const removeItem = useCallback(
		async (id: string) => {
			await updateItemQuantity(id, 0);
		},
		[updateItemQuantity],
	);

	const emptyCart = useCallback(async () => {
		return enqueue(async () => {
			const current = cartStore.read() as CartProps;
			const { cart } = await commitProposed({ ...current, items: [] });
			return cart;
		});
	}, []);

	const addCoupon = useCallback(
		async (code: string) => {
			return enqueue(async () => {
				const current = cartStore.read() as CartProps;
				const synced = current.id ? current : (await commitProposed(current)).cart;
				const { id } = synced;

				if (!id) throw new Error('Cart ID is not available');

				const result = await applyCoupon(id, code);
				await pullFromVtex(id);
				return result;
			});
		},
		[applyCoupon],
	);

	const state = useMemo(() => {
		const [total, subtotal, discounts] = cart.items.reduce(
			(acc, item) => {
				const [totalAcc, subtotalAcc, discountsAcc] = acc;
				const { listPrice, price, quantity } = item;

				return [
					totalAcc + listPrice * quantity,
					subtotalAcc + price * quantity,
					discountsAcc + (price - listPrice) * quantity,
				];
			},
			[0, 0, 0],
		);

		return {
			...cart,
			loading: isSyncing,
			isSyncing,
			addCoupon,
			hydrateFromVtex,
			getItem,
			addItem,
			updateItemQuantity: async (id: string, quantity: number) => {
				await updateItemQuantity(id, quantity);
			},
			updateItemQuantityConfirmed: async (id: string, quantity: number) => {
				await updateItemQuantity(id, quantity);
			},
			removeItem: async (id: string) => {
				await removeItem(id);
			},
			removeItemConfirmed: async (id: string) => {
				await removeItem(id);
			},
			emptyCart,
			inCart,
			isEmpty,
			total,
			discounts,
			subtotal,
		};
	}, [
		cart,
		isSyncing,
		addCoupon,
		hydrateFromVtex,
		getItem,
		addItem,
		updateItemQuantity,
		removeItem,
		emptyCart,
		inCart,
		isEmpty,
	]);

	return state;
}
