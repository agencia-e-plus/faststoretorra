import {
	ValidateCartMutationDocument,
	type IStoreCart,
	type IStoreOffer,
	type ValidateCartMutationMutation,
	type ValidateCartMutationMutationVariables,
} from '@faststore/core/api';
import { sessionStore_unstable as sessionStore } from '@faststore/core/experimental';

import type { CartItemProps, CartProps } from '../../hooks/useCart';

function getItemId(item: Pick<CartItemProps, 'itemOffered' | 'seller' | 'price'>) {
	return [
		item.itemOffered.sku,
		item.seller.identifier,
		item.itemOffered.additionalProperty?.map(({ propertyID }) => propertyID).join('-'),
	]
		.filter(Boolean)
		.join('::');
}

function cartToValidateInput(cart: CartProps): IStoreCart {
	return {
		order: {
			orderNumber: cart.id,
			shouldSplitItem: cart.shouldSplitItem,
			acceptedOffer: cart.items.map(
				({ price, listPrice, priceToken, seller, quantity, itemOffered }): IStoreOffer => ({
					price,
					listPrice,
					priceToken: priceToken ?? null,
					seller,
					quantity,
					itemOffered: {
						sku: itemOffered.sku,
						image: itemOffered.image,
						name: itemOffered.name,
						additionalProperty: itemOffered.additionalProperty,
					},
				}),
			),
		},
	};
}

function validatedCartToStore(validated: NonNullable<ValidateCartMutationMutation['validateCart']>): CartProps {
	return {
		id: validated.order.orderNumber,
		items: validated.order.acceptedOffer.map((item) => ({
			...item,
			id: getItemId(item),
		})),
		messages: validated.messages,
		shouldSplitItem: validated.order.shouldSplitItem ?? undefined,
	};
}

async function requestValidateCart(
	variables: ValidateCartMutationMutationVariables,
): Promise<ValidateCartMutationMutation['validateCart']> {
	const operation = ValidateCartMutationDocument as unknown as {
		__meta__: { operationName: string; operationHash: string };
	};

	const { operationName, operationHash } = operation.__meta__;
	const params = new URLSearchParams({ operationName, operationHash });

	const response = await fetch(`/api/graphql?${params.toString()}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ operationName, operationHash, variables }),
	});

	if (!response.ok) {
		throw new Error(`Failed to validate cart (${response.status})`);
	}

	const json = (await response.json()) as {
		data?: ValidateCartMutationMutation;
		errors?: Array<{ message?: string }>;
	};

	if (json.errors?.length) {
		throw new Error(json.errors[0]?.message ?? 'Failed to validate cart');
	}

	return json.data?.validateCart ?? null;
}

/** Builds a cart snapshot with an updated item quantity (0 removes the item). */
export function buildCartWithQuantity(cart: CartProps, itemId: string, quantity: number): CartProps {
	if (quantity <= 0) {
		return {
			...cart,
			items: cart.items.filter((item) => item.id !== itemId),
		};
	}

	const currentItem = cart.items.find((item) => item.id === itemId);

	if (!currentItem) {
		throw new Error(`Item with id not found: ${itemId}`);
	}

	return {
		...cart,
		items: cart.items.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
	};
}

/**
 * Syncs cart changes with VTEX via validateCart before updating the local store.
 * Returns the cart state confirmed by the platform.
 */
export async function validateCartWithPlatform(proposedCart: CartProps): Promise<CartProps> {
	const validated = await requestValidateCart({
		session: sessionStore.read(),
		cart: cartToValidateInput(proposedCart),
	});

	if (validated) {
		return validatedCartToStore(validated);
	}

	return proposedCart;
}

export { getItemId };
