import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { SearchProvider } from '@faststore/sdk';
import { createContext, useContext } from 'react';
import { useSearchParamsFromPath } from '../../../hooks/useSearchParamsFromPath';
import { ContextData, DEFAULT_CONTEXT_DATA, usePLPContext } from '../../../hooks/usePLPContext';
import { useApplySearchState } from '../../../sdk/search/applySearchState';
import { getCmsSearchOverrides, normalizeSearchProps, type SearchResultSearchProps } from '../../../sdk/vtex/search';
import { SearchStateSync } from './SearchStateSync';

export const SearchResultContext = createContext<ContextData>(DEFAULT_CONTEXT_DATA);

export const useSearchResultContext = () => {
	return useContext(SearchResultContext);
};

export interface SearchResultProviderProps extends React.PropsWithChildren {
	searchProps?: SearchResultSearchProps;
}

const DEFAULT_ITEMS_PER_PAGE = 24;

const SearchResultContextProvider = ({ children, searchProps }: SearchResultProviderProps) => {
	const plpContext = usePLPContext(searchProps);

	return <SearchResultContext.Provider value={plpContext}>{children}</SearchResultContext.Provider>;
};

export const SearchResultProvider = ({ children, searchProps }: SearchResultProviderProps) => {
	const pageContext = usePage();
	const applySearchState = useApplySearchState();
	const cmsDefaults = getCmsSearchOverrides(normalizeSearchProps(searchProps)) ?? {};
	const searchParams = useSearchParamsFromPath(cmsDefaults.sort);
	const itemsPerPage = cmsDefaults.first ?? DEFAULT_ITEMS_PER_PAGE;

	const hasTemplateSearchProvider = isPLP(pageContext) || isSearchPage(pageContext);

	if (hasTemplateSearchProvider) {
		return <SearchResultContextProvider searchProps={searchProps}>{children}</SearchResultContextProvider>;
	}

	return (
		<SearchProvider
			onChange={applySearchState}
			itemsPerPage={itemsPerPage}
			shouldResetInfiniteScroll
			{...searchParams}
		>
			<SearchStateSync />
			<SearchResultContextProvider searchProps={searchProps}>{children}</SearchResultContextProvider>
		</SearchProvider>
	);
};
