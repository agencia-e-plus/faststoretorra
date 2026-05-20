import { createContext, useContext } from 'react';
import { ContextData, DEFAULT_CONTEXT_DATA, usePLPContext } from '../../../hooks/usePLPContext';

export const SearchResultContext = createContext<ContextData>(DEFAULT_CONTEXT_DATA);

export const useSearchResultContext = () => {
	return useContext(SearchResultContext);
};

export interface SearchResultProviderProps extends React.PropsWithChildren {}

export const SearchResultProvider = ({ children }: SearchResultProviderProps) => {
	const plpContext = usePLPContext();

	return <SearchResultContext.Provider value={plpContext}>{children}</SearchResultContext.Provider>;
};
