import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { SearchProvider } from '@faststore/sdk';
import { createContext, useContext, useEffect } from 'react';
import { registerPageBaseFacets } from '../../../sdk/search/pageBaseFacets';
import { publishSearchResult } from '../../../sdk/search/searchResultBridge';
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
	/** CMS: Com Algolia / Sem Algolia (VTEX). */
	engine?: 'algolia' | 'vtex';
}

const DEFAULT_ITEMS_PER_PAGE = 24;

const SearchResultContextProvider = ({ children, searchProps, engine }: SearchResultProviderProps) => {
	const plpContext = usePLPContext(searchProps, engine);

	// Síncrono no render (não effect): precisa estar disponível antes de o effect de
	// defaults do CMS disparar a primeira escrita de URL. Idempotente.
	registerPageBaseFacets(plpContext.pageFacets);

	useEffect(() => {
		publishSearchResult(plpContext);
	});
	useEffect(() => () => publishSearchResult(null), []);

	return <SearchResultContext.Provider value={plpContext}>{children}</SearchResultContext.Provider>;
};

export const SearchResultProvider = ({ children, searchProps, engine }: SearchResultProviderProps) => {
	const pageContext = usePage();
	const applySearchState = useApplySearchState();
	const cmsDefaults = getCmsSearchOverrides(normalizeSearchProps(searchProps)) ?? {};
	const searchParams = useSearchParamsFromPath(cmsDefaults.sort);
	const itemsPerPage = cmsDefaults.first ?? DEFAULT_ITEMS_PER_PAGE;

	const hasTemplateSearchProvider = isPLP(pageContext) || isSearchPage(pageContext);

	if (hasTemplateSearchProvider) {
		return (
			<SearchResultContextProvider searchProps={searchProps} engine={engine}>
				{children}
			</SearchResultContextProvider>
		);
	}

	return (
		<SearchProvider
			onChange={applySearchState}
			itemsPerPage={itemsPerPage}
			shouldResetInfiniteScroll
			{...searchParams}
		>
			<SearchStateSync />
			<SearchResultContextProvider searchProps={searchProps} engine={engine}>
				{children}
			</SearchResultContextProvider>
		</SearchProvider>
	);
};
