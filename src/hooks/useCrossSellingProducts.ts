import { CrossSellingType, GetCrossSellingIdsQuery, GetCrossSellingIdsQueryVariables } from '@faststore/core/api';
import { Product } from '../sdk/vtex/product';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import { useProducts } from './useProducts';
import { GET_CROSS_SELLING_IDS_QUERY } from '../queries/vtex/cross-selling';

export const useCrossSellingIds = (crossSellingType: CrossSellingType, product?: Product, enabled = true) => {
	const productGroupID = product?.isVariantOf?.productGroupID;

	const { data, isLoading } = useQuery<GetCrossSellingIdsQuery, GetCrossSellingIdsQueryVariables>(
		GET_CROSS_SELLING_IDS_QUERY,
		{
			crossSellingType,
			productId: productGroupID ?? '',
		},
		{
			doNotRun: !enabled || !productGroupID,
		},
	);

	const { getCrossSellingIds = [] } = data ?? {};

	return { ids: isLoading ? [] : getCrossSellingIds, isLoading: enabled && !!productGroupID && isLoading };
};

// `enabled: false` skips both requests (ids -> products): with no ids, `useProducts` skips the
// products query on its own. Product cards mount one of these per card, so an invisible trigger
// must not fetch.
export const useCrossSellingProducts = (crossSellingType: CrossSellingType, product?: Product, enabled = true) => {
	const { ids } = useCrossSellingIds(crossSellingType, product, enabled);

	const { products, isLoading } = useProducts({
		type: 'products',
		products: ids,
		first: 50,
	});

	const sortedProducts = products.sort((a, b) => {
		const aIndex = ids.indexOf(a.isVariantOf.productGroupID);
		const bIndex = ids.indexOf(b.isVariantOf.productGroupID);
		return aIndex - bIndex;
	});

	return { products: sortedProducts, isLoading };
};
