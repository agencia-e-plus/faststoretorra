import { createContext, useContext } from 'react';
import { ContextData, DEFAULT_CONTEXT_DATA, usePLPContext } from '../../../hooks/usePLPContext';
import type { SearchProps } from '../../../sdk/vtex/search';

export const SearchResultContext = createContext<ContextData>(DEFAULT_CONTEXT_DATA);

export const useSearchResultContext = () => {
	return useContext(SearchResultContext);
};

export interface SearchResultProviderProps extends React.PropsWithChildren {
	searchProps?: SearchProps;
}

export const SearchResultProvider = ({ children, searchProps }: SearchResultProviderProps) => {
	const plpContext = usePLPContext(searchProps);

	return <SearchResultContext.Provider value={plpContext}>{children}</SearchResultContext.Provider>;
};
