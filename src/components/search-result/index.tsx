import { SearchResult as SearchResultComponent, SearchResultProps } from './SearchResult';
import { SearchResultProvider } from './SearchResultContext';
import { SEARCH_RESULT_MOCK } from './search-result.mock';

export const SearchResult = (props: SearchResultProps) => {
	return (
		<SearchResultProvider>
			<SearchResultComponent {...SEARCH_RESULT_MOCK} />
		</SearchResultProvider>
	);
};

export { SearchResultSchema } from './SearchResult';
