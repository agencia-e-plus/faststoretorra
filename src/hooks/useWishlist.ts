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
}

export interface UseWishlistResult {
	items: WishlistItem[];
	loading: boolean;
	mutating: boolean;
	error: Error | null;
	refetch: () => void;
	isLoggedIn: boolean;
	addItem: (input: { productId: string; skuId: string }) => Promise<void>;
	removeItem: (input: { productId: string; skuId: string }) => Promise<void>;
}

interface WishlistQueryItem {
	id?: string | null;
	userId: string;
	productId: string;
	skuId: string;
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
	userId: string;
	item: {
		productId: string;
		skuId: string;
	};
}

interface RemoveWishlistItemData {
	removeWishlistItem: {
		id?: string | null;
		userId: string;
	};
}

interface RemoveWishlistItemVariables {
	userId: string;
	productId: string;
	skuId: string;
}

const wishlistQuery = gql(`
  query Wishlist($userId: String!) {
    wishlist(userId: $userId) {
      id
      userId
      items {
        id
        userId
        productId
        skuId
      }
    }
  }
`);

const addWishlistItemMutation = gql(`
  mutation AddWishlistItem($userId: String!, $item: WishlistItemInput!) {
    addWishlistItem(userId: $userId, item: $item) {
      id
      userId
    }
  }
`);

const removeWishlistItemMutation = gql(`
  mutation RemoveWishlistItem($userId: String!, $productId: String!, $skuId: String!) {
    removeWishlistItem(userId: $userId, productId: $productId, skuId: $skuId) {
      id
      userId
    }
  }
`);

export function useWishlist(): UseWishlistResult {
	const session = useSession();
	const person = session?.person;
	const userId = person?.id ?? null;
	const isLoggedIn = !!userId;

	const { data, error, isLoading, mutate } = useQuery<WishlistQueryData, { userId: string }>(
		wishlistQuery,
		{ userId: userId ?? '' },
		{
			doNotRun: !isLoggedIn,
		},
	);

	const [runAdd, addResponse] = useLazyQuery<AddWishlistItemData, AddWishlistItemVariables>(addWishlistItemMutation, {
		userId: userId ?? '',
		item: { productId: '', skuId: '' },
	});

	const [runRemove, removeResponse] = useLazyQuery<RemoveWishlistItemData, RemoveWishlistItemVariables>(
		removeWishlistItemMutation,
		{
			userId: userId ?? '',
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
		})) ?? [];

	const addItem = useCallback(
		async ({ productId, skuId }: { productId: string; skuId: string }) => {
			if (!userId) {
				throw new Error('Usuário não logado');
			}

			await runAdd({
				userId,
				item: {
					productId,
					skuId,
				},
			});
		},
		[userId, runAdd],
	);

	const removeItem = useCallback(
		async ({ productId, skuId }: { productId: string; skuId: string }) => {
			if (!userId) {
				throw new Error('Usuário não logado');
			}

			await runRemove({
				userId,
				productId,
				skuId,
			});
		},
		[userId, runRemove],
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
