import { useContext } from 'react';
import { SearchResultContext } from '../components/sections/search-result/SearchResultContext';

export const useSearchResultContext = () => {
	return useContext(SearchResultContext);
};
