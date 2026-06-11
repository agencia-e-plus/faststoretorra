import { useQuery_unstable as useQuery } from '@faststore/core/experimental';

import { GET_MASTERDATA_COUPONS_QUERY } from '../queries/vtex/coupon';

interface MasterdataCouponsQueryData {
	masterdataCoupons: string[];
}

export function useMasterdataCoupons() {
	const { data, isLoading, error } = useQuery<MasterdataCouponsQueryData>(GET_MASTERDATA_COUPONS_QUERY, {});

	return {
		coupons: data?.masterdataCoupons ?? [],
		loading: isLoading,
		error: (error as Error) ?? null,
	};
}
