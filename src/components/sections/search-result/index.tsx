import { SearchResult as SearchResultComponent, SearchResultProps } from './SearchResult';
import { SearchResultProvider } from './SearchResultContext';

export const SearchResult = (props: SearchResultProps) => {
	return (
		<SearchResultProvider searchProps={props.searchProps}>
			<SearchResultComponent {...props} />
		</SearchResultProvider>
	);
};

export { SearchResultSchema } from './SearchResult';
