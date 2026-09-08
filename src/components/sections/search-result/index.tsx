'use client';

import { SearchResult as SearchResultComponent, SearchResultProps } from './SearchResult';
import { SearchResultProvider } from './SearchResultContext';

export const SearchResult = (props: SearchResultProps) => {
	return (
		<SearchResultProvider searchProps={props.searchProps} engine={props.engine}>
			<SearchResultComponent {...props} />
		</SearchResultProvider>
	);
};
