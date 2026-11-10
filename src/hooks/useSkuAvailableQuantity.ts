import { useEffect, useMemo } from 'react';
import { create } from 'zustand';

import { SKU_AVAILABLE_QUANTITIES_QUERY } from '../queries/vtex/availableQuantity';

/** Soft TTL — Checkout stock changes often; avoid sticky SPA session values. */
const CACHE_TTL_MS = 45_000;

interface SkuAvailableQuantityItem {
	skuId: string;
	quantity: number | null;
}

interface SkuAvailableQuantitiesData {
	skuAvailableQuantities: SkuAvailableQuantityItem[];
}

/** Per-SKU probe result. `quantity: null` means “enough stock” (≥ threshold) or unknown after a successful probe. */
interface SkuQuantityEntry {
	quantity: number | null;
	fetchedAt: number;
}

interface SkuQuantitiesState {
	/** Key: `${sellerId}::${skuId}` */
	entries: Record<string, SkuQuantityEntry>;
}

const useSkuQuantitiesStore = create<SkuQuantitiesState>(() => ({
	entries: {},
}));

const inflight = new Set<string>();

const entryKey = (sellerId: string, skuId: string) => `${sellerId}::${skuId}`;

const isFresh = (entry: SkuQuantityEntry | undefined, now = Date.now()) =>
	Boolean(entry && now - entry.fetchedAt < CACHE_TTL_MS);

const getQueryMeta = () => {
	const operation = SKU_AVAILABLE_QUANTITIES_QUERY as unknown as {
		__meta__: { operationName: string; operationHash: string };
	};

	return operation.__meta__;
};

const toEntries = (rows: SkuAvailableQuantityItem[] | undefined, sellerId: string, fetchedAt: number) => {
	const entries: Record<string, SkuQuantityEntry> = {};

	for (const row of rows ?? []) {
		if (!row.skuId) continue;
		entries[entryKey(sellerId, row.skuId)] = {
			quantity: typeof row.quantity === 'number' && Number.isFinite(row.quantity) ? row.quantity : null,
			fetchedAt,
		};
	}

	return entries;
};

async function fetchSkuAvailableQuantities(skuIds: string[], sellerId: string) {
	const { operationName, operationHash } = getQueryMeta();
	const params = new URLSearchParams({ operationName, operationHash });

	const response = await fetch(`/api/graphql?${params.toString()}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			operationName,
			operationHash,
			variables: { skuIds, sellerId },
		}),
	});

	if (!response.ok) {
		throw new Error(`Failed to fetch SKU quantities (${response.status})`);
	}

	const json = (await response.json()) as {
		data?: SkuAvailableQuantitiesData;
		errors?: Array<{ message?: string }>;
	};

	if (json.errors?.length) {
		throw new Error(json.errors[0]?.message ?? 'Failed to fetch SKU quantities');
	}

	return toEntries(json.data?.skuAvailableQuantities, sellerId, Date.now());
}

export function useSkuAvailableQuantities(skuIds: string[], sellerId = '1') {
	const skuIdsKey = skuIds.join('|');
	const entries = useSkuQuantitiesStore((state) => state.entries);

	useEffect(() => {
		if (!skuIdsKey) return;

		const ids = skuIdsKey.split('|').filter(Boolean);
		const now = Date.now();
		const missing = ids.filter((skuId) => {
			const key = entryKey(sellerId, skuId);
			if (inflight.has(key)) return false;
			return !isFresh(useSkuQuantitiesStore.getState().entries[key], now);
		});

		if (missing.length === 0) return;

		for (const skuId of missing) inflight.add(entryKey(sellerId, skuId));

		void fetchSkuAvailableQuantities(missing, sellerId)
			.then((nextEntries) => {
				useSkuQuantitiesStore.setState((state) => ({
					entries: { ...state.entries, ...nextEntries },
				}));
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				for (const skuId of missing) inflight.delete(entryKey(sellerId, skuId));
			});
	}, [sellerId, skuIdsKey]);

	return useMemo(() => {
		const getEntry = (skuId?: string) => {
			if (!skuId) return undefined;
			const entry = entries[entryKey(sellerId, skuId)];
			return isFresh(entry) ? entry : undefined;
		};

		return {
			/** Numeric probe result only (includes `0`). `undefined` = not ready or enough stock (null probe). */
			getQuantity: (skuId?: string) => {
				const entry = getEntry(skuId);
				return typeof entry?.quantity === 'number' ? entry.quantity : undefined;
			},
			/**
			 * Checkout verdict when the probe is fresh.
			 * `undefined` = not ready yet (fall back to catalog/IS).
			 * `true` = in stock (qty > 0 or null / enough stock).
			 * `false` = sold out (qty === 0).
			 */
			isCheckoutAvailable: (skuId?: string): boolean | undefined => {
				const entry = getEntry(skuId);
				if (!entry) return undefined;
				return entry.quantity !== 0;
			},
		};
	}, [entries, sellerId]);
}

export function useSkuAvailableQuantity(skuId?: string, sellerId = '1') {
	const skuIds = useMemo(() => (skuId ? [skuId] : []), [skuId]);
	const { getQuantity, isCheckoutAvailable } = useSkuAvailableQuantities(skuIds, sellerId);

	return {
		availableQuantity: getQuantity(skuId),
		isLoading: Boolean(skuId) && isCheckoutAvailable(skuId) === undefined,
	};
}
