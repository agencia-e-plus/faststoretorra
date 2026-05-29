import { CrossSellingType, GetCrossSellingIdsQuery, GetCrossSellingIdsQueryVariables } from '@faststore/core/api';
import { Product } from '../sdk/vtex/product';
import { useQuery_unstable as useQuery } from '@faststore/core/experimental';
import { useProducts } from './useProducts';
import { GET_CROSS_SELLING_IDS_QUERY } from '../queries/vtex/cross-selling';

export const useCrossSellingIds = (crossSellingType: CrossSellingType, product?: Product) => {
	const productGroupID = product?.isVariantOf?.productGroupID;

	const { data, isLoading } = useQuery<GetCrossSellingIdsQuery, GetCrossSellingIdsQueryVariables>(
		GET_CROSS_SELLING_IDS_QUERY,
		{
			crossSellingType,
			productId: productGroupID ?? '',
		},
		{
			doNotRun: !productGroupID,
		},
	);

	const { getCrossSellingIds = [] } = data ?? {};

	return { ids: isLoading ? [] : getCrossSellingIds };
};

export const useCrossSellingProducts = (crossSellingType: CrossSellingType, product?: Product) => {
	const { ids } = useCrossSellingIds(crossSellingType, product);

	const { products, isLoading } = useProducts({
		type: 'products',
		products: ids,
		first: 50,
	});

	return { products, isLoading };
};
