'use client';

import { useCallback } from 'react';

import { gql } from '@faststore/core/api';
import {
	useLazyQuery_unstable as useLazyQuery,
	useQuery_unstable as useQuery,
	useSession_unstable as useSession,
} from '@faststore/core/experimental';

export interface WishlistItem {
	id: string;
	userId: string;
	productId: string;
	skuId: string;
	/** `cart` quando entrou automaticamente ao ir para o carrinho. */
	source: 'favorite' | 'cart';
}

export interface UseWishlistResult {
	items: WishlistItem[];
	loading: boolean;
	mutating: boolean;
	error: Error | null;
	refetch: () => void;
	isLoggedIn: boolean;
	addItem: (input: { productId: string; skuId: string; source?: 'favorite' | 'cart' }) => Promise<void>;
	removeItem: (input: { productId: string; skuId: string }) => Promise<void>;
}

interface WishlistQueryItem {
	id?: string | null;
	userId: string;
	productId: string;
	skuId: string;
	source?: string | null;
}

interface WishlistQueryData {
	wishlist: {
		id?: string | null;
		userId: string;
		items: WishlistQueryItem[];
	} | null;
}

interface AddWishlistItemData {
	addWishlistItem: {
		id?: string | null;
		userId: string;
	};
}

interface AddWishlistItemVariables {
	email: string;
	item: {
		productId: string;
		skuId: string;
		source?: string;
	};
}

interface RemoveWishlistItemData {
	removeWishlistItem: {
		id?: string | null;
		userId: string;
	};
}

interface RemoveWishlistItemVariables {
	email: string;
	productId: string;
	skuId: string;
}

const wishlistQuery = gql(`
  query Wishlist($email: String!) {
    wishlist(email: $email) {
      id
      userId
      items {
        id
        userId
        productId
        skuId
        source
      }
    }
  }
`);

const addWishlistItemMutation = gql(`
  mutation AddWishlistItem($email: String!, $item: WishlistItemInput!) {
    addWishlistItem(email: $email, item: $item) {
      id
      userId
    }
  }
`);

const removeWishlistItemMutation = gql(`
  mutation RemoveWishlistItem($email: String!, $productId: String!, $skuId: String!) {
    removeWishlistItem(email: $email, productId: $productId, skuId: $skuId) {
      id
      userId
    }
  }
`);

export function useWishlist(): UseWishlistResult {
	const session = useSession();
	const person = session?.person;
	const email = person?.email?.trim().toLowerCase() || null;
	const isLoggedIn = Boolean(person?.id && email);

	const { data, error, isLoading, mutate } = useQuery<WishlistQueryData, { email: string }>(
		wishlistQuery,
		{ email: email ?? '' },
		{
			doNotRun: !isLoggedIn,
		},
	);

	const [runAdd, addResponse] = useLazyQuery<AddWishlistItemData, AddWishlistItemVariables>(addWishlistItemMutation, {
		email: email ?? '',
		item: { productId: '', skuId: '' },
	});

	const [runRemove, removeResponse] = useLazyQuery<RemoveWishlistItemData, RemoveWishlistItemVariables>(
		removeWishlistItemMutation,
		{
			email: email ?? '',
			productId: '',
			skuId: '',
		},
	);

	const mutating = Boolean(addResponse.isLoading || removeResponse.isLoading);

	const items: WishlistItem[] =
		data?.wishlist?.items?.map((item, index) => ({
			id: item.id ?? `${data.wishlist?.id ?? 'wishlist'}-${index}`,
			userId: item.userId,
			productId: item.productId,
			skuId: item.skuId,
			source: item.source === 'cart' ? 'cart' : 'favorite',
		})) ?? [];

	const addItem = useCallback(
		async ({ productId, skuId, source }: { productId: string; skuId: string; source?: 'favorite' | 'cart' }) => {
			if (!email) {
				throw new Error('Usuário não logado');
			}

			await runAdd({
				email,
				item: {
					productId,
					skuId,
					...(source ? { source } : {}),
				},
			});
		},
		[email, runAdd],
	);

	const removeItem = useCallback(
		async ({ productId, skuId }: { productId: string; skuId: string }) => {
			if (!email) {
				throw new Error('Usuário não logado');
			}

			await runRemove({
				email,
				productId,
				skuId,
			});
		},
		[email, runRemove],
	);

	const queryError = (error as Error) ?? null;
	const mutationError =
		(addResponse.error as Error | undefined) ?? (removeResponse.error as Error | undefined) ?? null;

	return {
		items,
		loading: isLoading,
		mutating,
		error: queryError ?? mutationError,
		refetch: () => mutate(),
		isLoggedIn,
		addItem,
		removeItem,
	};
}
