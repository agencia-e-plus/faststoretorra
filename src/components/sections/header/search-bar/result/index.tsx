import { useAlgoliaSuggestions } from '../../../../../hooks/useAlgoliaSuggestions';
import { useIntelligentSearchSuggestions, type useSuggestions } from '../../../../../hooks/useSuggestions';
import { isAlgoliaConfigured, isAlgoliaEnvEnabled } from '../../../../../sdk/algolia';
import type { Suggestions } from '../index';
import { ProductList } from './product-list';
import { TermList } from './term-list';

interface Props {
	searchTerm?: string;
	useAlgoliaAutocomplete?: boolean;
	searchSuggestions?: Suggestions[];
}

type SearchResult = ReturnType<typeof useSuggestions>;

const EMPTY_RESULT: SearchResult = {
	error: null,
	products: [],
	terms: [],
	loading: false,
	algoliaInsights: null,
	algoliaIndex: undefined,
};

const SearchBarResultView = ({ searchTerm = '', searchSuggestions, result }: Props & { result: SearchResult }) => {
	const { error, products, terms, loading, algoliaInsights, algoliaIndex } = result;

	if (error) return null;

	return (
		<div
			className={`border-neutral-4 desktop:h-[460px] absolute top-0 left-0 z-20 hidden w-full rounded-b-2xl border bg-white pt-[40px] shadow-lg transition-all group-focus-within:block lg:rounded-none lg:border-none`}
			{...(algoliaIndex ? { 'data-insights-index': algoliaIndex } : {})}
		>
			<div className="desktop:justify-between desktop:gap-14 mt-6 flex h-full w-full flex-col gap-4 py-2 pr-4 pl-4 lg:flex-row lg:pr-[48px] lg:pl-[56px]">
				<TermList
					searchTerm={searchTerm}
					terms={terms}
					loading={loading}
					searchSuggestions={searchSuggestions}
				/>

				{terms.length > 0 && products.length > 0 && (
					<div className="border-neutral-4 desktop:block hidden h-full border-l" />
				)}

				<ProductList
					products={products}
					searchTerm={searchTerm}
					loading={loading}
					algoliaInsights={algoliaInsights}
				/>
			</div>
		</div>
	);
};

const IntelligentSearchResult = (props: Props & { searchTerm: string }) => {
	const result = useIntelligentSearchSuggestions(props.searchTerm);
	return <SearchBarResultView {...props} result={result} />;
};

export const SearchBarResult = ({ searchTerm = '', useAlgoliaAutocomplete = false, searchSuggestions }: Props) => {
	const useAlgolia = Boolean(useAlgoliaAutocomplete) && isAlgoliaConfigured() && isAlgoliaEnvEnabled();
	const algoliaResult = useAlgoliaSuggestions(useAlgolia ? searchTerm : '');
	const props = { searchTerm, searchSuggestions };

	if (useAlgolia) return <SearchBarResultView {...props} result={algoliaResult} />;
	if (!searchTerm) return <SearchBarResultView {...props} result={EMPTY_RESULT} />;
	return <IntelligentSearchResult {...props} />;
};
