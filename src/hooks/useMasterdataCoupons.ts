import { useCallback } from 'react';

import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import { MASTERDATA_COUPON_EXISTS_QUERY } from '../queries/vtex/coupon';

interface MasterdataCouponExistsData {
	masterdataCouponExists: boolean;
}

interface MasterdataCouponExistsVariables {
	name: string;
}

export function useMasterdataCouponCheck() {
	const [runCheck, { isLoading, error }] = useLazyQuery<MasterdataCouponExistsData, MasterdataCouponExistsVariables>(
		MASTERDATA_COUPON_EXISTS_QUERY,
		{ name: '' },
		{ fetchOptions: { method: 'POST' } },
	);

	const checkCouponExists = useCallback(
		async (name: string): Promise<boolean> => {
			const trimmed = name.trim();

			if (!trimmed) {
				return false;
			}

			const result = await runCheck({ name: trimmed });

			return Boolean(result?.masterdataCouponExists);
		},
		[runCheck],
	);

	return {
		checkCouponExists,
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}
