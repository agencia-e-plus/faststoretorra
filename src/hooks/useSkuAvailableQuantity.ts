import { useEffect } from 'react';
import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import { SKU_AVAILABLE_QUANTITY_QUERY } from '../queries/vtex/availableQuantity';

interface SkuAvailableQuantityData {
	skuAvailableQuantity: number | null;
}

interface SkuAvailableQuantityVariables {
	skuId: string;
	sellerId: string;
}

export function useSkuAvailableQuantity(skuId?: string, sellerId = '1') {
	const [run, { data, isLoading }] = useLazyQuery<SkuAvailableQuantityData, SkuAvailableQuantityVariables>(
		SKU_AVAILABLE_QUANTITY_QUERY,
		{ skuId: skuId ?? '', sellerId },
		{ fetchOptions: { method: 'POST' } },
	);

	useEffect(() => {
		if (!skuId) return;
		void run({ skuId, sellerId });
	}, [run, sellerId, skuId]);

	const raw = skuId ? data?.skuAvailableQuantity : undefined;

	return {
		availableQuantity: typeof raw === 'number' ? raw : undefined,
		isLoading: !skuId ? false : isLoading,
	};
}
