import { useMemo } from 'react';
import { SearchResult } from '../search-result';
import type { SearchResultSearchProps } from '../../../sdk/vtex/search';
import { useProductAnalysisStore } from './product-analysis-state';

export const ProductAnalysisListing = () => {
	const searchedProductId = useProductAnalysisStore((state) => state.searchedProductId);

	const searchProps = useMemo<SearchResultSearchProps | undefined>(
		() => (searchedProductId ? { type: 'products', products: [searchedProductId] } : undefined),
		[searchedProductId],
	);

	if (!searchProps) return null;

	return <SearchResult sectionProps={{}} searchProps={searchProps} />;
};
