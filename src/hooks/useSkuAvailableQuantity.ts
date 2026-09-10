import { useEffect, useMemo } from 'react';
import { create } from 'zustand';

import { SKU_AVAILABLE_QUANTITIES_QUERY } from '../queries/vtex/availableQuantity';

interface SkuAvailableQuantityItem {
	skuId: string;
	quantity: number | null;
}

interface SkuAvailableQuantitiesData {
	skuAvailableQuantities: SkuAvailableQuantityItem[];
}

interface SkuQuantitiesState {
	cacheKey?: string;
	quantities: Record<string, number>;
}

const useSkuQuantitiesStore = create<SkuQuantitiesState>(() => ({
	quantities: {},
}));

let inflightKey: string | undefined;

const getQueryMeta = () => {
	const operation = SKU_AVAILABLE_QUANTITIES_QUERY as unknown as {
		__meta__: { operationName: string; operationHash: string };
	};

	return operation.__meta__;
};

const toQuantityMap = (rows: SkuAvailableQuantityItem[] | undefined) => {
	const quantities: Record<string, number> = {};

	for (const row of rows ?? []) {
		if (typeof row.quantity === 'number') {
			quantities[row.skuId] = row.quantity;
		}
	}

	return quantities;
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

	return toQuantityMap(json.data?.skuAvailableQuantities);
}

export function useSkuAvailableQuantities(skuIds: string[], sellerId = '1') {
	const skuIdsKey = skuIds.join('|');
	const cacheKey = `${sellerId}::${skuIdsKey}`;
	const storedKey = useSkuQuantitiesStore((state) => state.cacheKey);
	const quantities = useSkuQuantitiesStore((state) => state.quantities);
	const ready = storedKey === cacheKey;

	useEffect(() => {
		if (!skuIdsKey) return;
		if (useSkuQuantitiesStore.getState().cacheKey === cacheKey) return;
		if (inflightKey === cacheKey) return;

		inflightKey = cacheKey;
		const ids = skuIdsKey.split('|');

		void fetchSkuAvailableQuantities(ids, sellerId)
			.then((nextQuantities) => {
				useSkuQuantitiesStore.setState({ cacheKey, quantities: nextQuantities });
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				if (inflightKey === cacheKey) inflightKey = undefined;
			});
	}, [cacheKey, sellerId, skuIdsKey]);

	return {
		quantities: ready ? quantities : {},
		getQuantity: (skuId?: string) => (ready && skuId ? quantities[skuId] : undefined),
	};
}

export function useSkuAvailableQuantity(skuId?: string, sellerId = '1') {
	const skuIds = useMemo(() => (skuId ? [skuId] : []), [skuId]);
	const { getQuantity } = useSkuAvailableQuantities(skuIds, sellerId);

	return {
		availableQuantity: getQuantity(skuId),
		isLoading: Boolean(skuId) && getQuantity(skuId) == null,
	};
}
