import { useContext } from 'react';
import { SearchResultContext } from '../components/search-result/SearchResultContext';

export const useSearchResultContext = () => {
	return useContext(SearchResultContext);
};
