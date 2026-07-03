import { useLazyQuery_unstable as useLazyQuery, useQuery_unstable as useQuery } from '@faststore/core/experimental';
import type {
	GetProductAnalysisCategoryTreeQuery,
	GetProductAnalysisCategoryTreeQueryVariables,
	GetProductAnalysisSearchQuery,
	GetProductAnalysisSearchQueryVariables,
} from '@faststore/core/api';
import {
	GET_PRODUCT_ANALYSIS_CATEGORY_TREE_QUERY,
	GET_PRODUCT_ANALYSIS_SEARCH_QUERY,
} from '../../../queries/vtex/product-analysis';
import type { AnalysisSearchResult } from './types';

const mapSearchResult = (
	result: NonNullable<GetProductAnalysisSearchQuery['productAnalysisSearch']>,
): AnalysisSearchResult => ({
	productGroupId: result.productGroupId,
	similarProductGroupIds: result.similarProductGroupIds,
	listingProductGroupIds: result.listingProductGroupIds,
	categoriesIds: result.categoriesIds.map(({ ids }) => ids),
	categoryProperties: result.categoryProperties,
	categoryPath: result.categoryPath,
	breadcrumbList: {
		itemListElement: result.breadcrumbList.itemListElement.map((item) => ({
			name: item.name,
			position: item.position,
			item: item.item,
		})),
		numberOfItems: result.breadcrumbList.numberOfItems,
	},
});

export const useProductAnalysisCategoryTree = () => {
	return useQuery<GetProductAnalysisCategoryTreeQuery, GetProductAnalysisCategoryTreeQueryVariables>(
		GET_PRODUCT_ANALYSIS_CATEGORY_TREE_QUERY,
		{ categoryLevels: 3 },
	);
};

export const useProductAnalysisSearch = () => {
	const [runSearch, { isLoading }] = useLazyQuery<
		GetProductAnalysisSearchQuery,
		GetProductAnalysisSearchQueryVariables
	>(GET_PRODUCT_ANALYSIS_SEARCH_QUERY, { productId: '' });

	const searchProduct = async (productId: string): Promise<AnalysisSearchResult | null> => {
		const data = await runSearch({ productId });
		const result = data?.productAnalysisSearch;
		return result ? mapSearchResult(result) : null;
	};

	return { searchProduct, isSearching: isLoading };
};
