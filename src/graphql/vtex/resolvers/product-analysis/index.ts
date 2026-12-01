import { fetchProductAnalysisCategoryTree, searchProductAnalysisData } from '../../../../sdk/vtex/product-analysis';
import type { AnalysisSearchResult } from '../../../../sdk/vtex/product-analysis/types';
import { stripBreadcrumbTrailingSlash } from '../../../../utils/stripBreadcrumbTrailingSlash';
import { resolveOrFallback } from '../resolveOrFallback';

type CategoryTreeArgs = {
	categoryLevels?: number;
};

type SearchArgs = {
	productId: string;
};

const mapSearchResult = (result: AnalysisSearchResult) => ({
	...result,
	categoriesIds: result.categoriesIds.map((ids) => ({ ids })),
	breadcrumbList: {
		itemListElement: result.breadcrumbList.itemListElement.map((item) => ({
			name: item.name ?? '',
			item: stripBreadcrumbTrailingSlash(item.item ?? ''),
			position: item.position ?? 0,
		})),
		numberOfItems: result.breadcrumbList.numberOfItems ?? 0,
	},
});

export const productAnalysisResolver = {
	Query: {
		productAnalysisCategoryTree: async (_: unknown, { categoryLevels = 3 }: CategoryTreeArgs) => {
			return resolveOrFallback('productAnalysisCategoryTree', [], () =>
				fetchProductAnalysisCategoryTree(categoryLevels),
			);
		},
		productAnalysisSearch: async (_: unknown, { productId }: SearchArgs) => {
			return resolveOrFallback('productAnalysisSearch', null, async () => {
				const result = await searchProductAnalysisData(productId);
				return result ? mapSearchResult(result) : null;
			});
		},
	},
};
