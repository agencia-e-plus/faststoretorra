'use client';

import { createCartStore, createSessionStore } from '@faststore/sdk';
import type { Cart, Session } from '@faststore/sdk';
import useSWR from 'swr';
import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { SWRConfiguration } from 'swr';
import storeConfig from '../../../discovery.config';

import {
	ClientSearchSuggestionsQueryDocument,
	ValidateCartMutationDocument,
	ValidateSessionDocument,
	type IStoreCart,
	type IStoreOffer,
	type IStoreSession,
	type ValidateCartMutationMutation,
	type ValidateCartMutationMutationVariables,
	type ValidateSessionMutation,
	type ValidateSessionMutationVariables,
} from '../api';
import { request } from '../graphql/request';
import { isSameCartSnapshot } from './cart-validation';

export type QueryOptions = SWRConfiguration & {
	doNotRun?: boolean;
	fetchOptions?: RequestInit;
};

const getSessionCacheKeySuffix = () => {
	const session = sessionStore_unstable.read();
	const personId = session.person?.id ?? '';
	const postalCode = session.postalCode ?? '';
	return personId || postalCode ? `${personId}::${postalCode}` : '';
};

const getKey = (operationName: string, variables: unknown) =>
	`${operationName}::${JSON.stringify(variables)}::${getSessionCacheKeySuffix()}`;

export const useQuery_unstable = <Data, Variables = Record<string, unknown>>(
	operation: { __meta__?: { operationName?: string } },
	variables: Variables,
	options?: QueryOptions,
) =>
	useSWR<Data>(
		options?.doNotRun ? null : getKey(operation.__meta__?.operationName ?? 'UnknownOperation', variables),
		() => request<Data, Variables>(operation, variables, options),
		{
			errorRetryCount: 3,
			refreshWhenHidden: false,
			refreshWhenOffline: false,
			revalidateOnFocus: false,
			revalidateOnReconnect: false,
			shouldRetryOnError: true,
			...options,
		},
	);

export const useLazyQuery_unstable = <Data, Variables = Record<string, unknown>>(
	operation: { __meta__?: { operationName?: string } },
	variables: Variables,
	options?: QueryOptions,
) => {
	const optionsRef = useRef(options);
	optionsRef.current = options;
	const response = useSWR<Data | null>(
		getKey(operation.__meta__?.operationName ?? 'UnknownOperation', variables),
		() => null,
		{
			errorRetryCount: 3,
			refreshWhenHidden: false,
			refreshWhenOffline: false,
			revalidateOnFocus: false,
			revalidateOnReconnect: false,
			shouldRetryOnError: true,
			...options,
		},
	);
	const mutate = response.mutate;
	const execute = useCallback(
		async (nextVariables: Variables) => {
			const data = await request<Data, Variables>(operation, nextVariables, optionsRef.current);
			await mutate(data, false);
			return data;
		},
		[mutate, operation],
	);
	return [execute, response] as const;
};

type LocalCartItem = {
	id: string;
	quantity: number;
	price: number;
	listPrice: number;
	seller: { identifier: string };
	itemOffered: {
		sku: string;
		additionalProperty?: Array<{ propertyID: string }>;
		[key: string]: unknown;
	};
	[key: string]: unknown;
};

type LocalCart = Cart<LocalCartItem> & {
	messages?: unknown[];
	shouldSplitItem?: boolean;
};

const cartConfig: LocalCart = {
	...storeConfig.cart,
	items: [],
	messages: storeConfig.cart.messages ?? [],
	shouldSplitItem: storeConfig.cart.shouldSplitItem ?? true,
};

const sessionConfig: Session = {
	...storeConfig.session,
	deliveryMode: storeConfig.session.deliveryMode ?? null,
	addressType: storeConfig.session.addressType ?? null,
	city: ((storeConfig.session as unknown as Record<string, unknown>).city as string | null | undefined) ?? null,
	postalCode: storeConfig.session.postalCode ?? null,
	geoCoordinates: storeConfig.session.geoCoordinates ?? null,
	person: storeConfig.session.person ?? null,
	b2b: null,
	marketingData: null,
	refreshAfter: null,
};

const validateSession = async (session: Session): Promise<Session | null> => {
	try {
		const data = await request<ValidateSessionMutation, ValidateSessionMutationVariables>(ValidateSessionDocument, {
			session: session as unknown as IStoreSession,
			search: typeof window === 'undefined' ? '' : window.location.search,
		});
		return (data.validateSession as unknown as Session | null) ?? null;
	} catch {
		return null;
	}
};

const defaultSessionStore = createSessionStore(sessionConfig, validateSession as any, 'fs::session');

const getItemId = (item: Pick<LocalCartItem, 'itemOffered' | 'seller'>) =>
	[
		item.itemOffered.sku,
		item.seller.identifier,
		item.itemOffered.additionalProperty?.map(({ propertyID }) => propertyID).join('-'),
	]
		.filter(Boolean)
		.join('::');

const validateCart = async (cart: LocalCart): Promise<LocalCart | null> => {
	const variables = {
		session: defaultSessionStore.read() as unknown as IStoreSession,
		cart: {
			order: {
				orderNumber: cart.id,
				shouldSplitItem: cart.shouldSplitItem,
				acceptedOffer: cart.items.map(
					({ price, listPrice, seller, quantity, itemOffered }): IStoreOffer => ({
						price,
						listPrice,
						seller,
						quantity,
						itemOffered: {
							sku: itemOffered.sku,
							name: itemOffered.name,
							image: itemOffered.image,
							additionalProperty: itemOffered.additionalProperty,
						} as IStoreOffer['itemOffered'],
					}),
				),
			},
		} as IStoreCart,
	} satisfies ValidateCartMutationMutationVariables;
	const data = await request<ValidateCartMutationMutation, ValidateCartMutationMutationVariables>(
		ValidateCartMutationDocument,
		variables,
	);
	const validated = data.validateCart;
	if (!validated) return null;
	const nextCart = {
		id: validated.order.orderNumber,
		items: validated.order.acceptedOffer.map((item) => ({ ...item, id: getItemId(item) })) as LocalCartItem[],
		messages: validated.messages,
		shouldSplitItem: validated.order.shouldSplitItem ?? undefined,
	};
	return isSameCartSnapshot(cart, nextCart) ? null : nextCart;
};

const defaultCartStore = createCartStore<any>(cartConfig, validateCart as any, 'fs::cart');
export const cartStore_unstable = {
	...defaultCartStore,
	addItem: (item: Omit<LocalCartItem, 'id'>) => {
		const nextItem = { ...item, id: getItemId(item as LocalCartItem) } as LocalCartItem;
		(defaultCartStore.addItem as (value: LocalCartItem) => void)(nextItem);
	},
};

export const sessionStore_unstable = {
	...defaultSessionStore,
	set: (value: Session) => {
		defaultSessionStore.set(value);
		defaultCartStore.set(defaultCartStore.read());
	},
};

export const useSession_unstable = () =>
	useSyncExternalStore(
		sessionStore_unstable.subscribe,
		sessionStore_unstable.read,
		sessionStore_unstable.readInitial,
	);

export const useSuggestions_unstable = (term: string) => {
	const session = useSession_unstable();
	const variables = {
		term,
		selectedFacets: [
			{ key: 'channel', value: session.channel ?? '' },
			{ key: 'locale', value: session.locale },
		],
	};
	return useQuery_unstable(ClientSearchSuggestionsQueryDocument, variables, {
		doNotRun: term === null || term === undefined || term.trim().length === 0,
	});
};

export type { Cart, Session };
