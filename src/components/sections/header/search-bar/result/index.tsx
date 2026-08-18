import { useSuggestions } from '../../../../../hooks/useSuggestions';
import type { Suggestions } from '../index';
import { ProductList } from './product-list';
import { TermList } from './term-list';

interface Props {
	searchTerm?: string;
	useAlgoliaAutocomplete?: boolean;
	searchSuggestions?: Suggestions[];
}

export const SearchBarResult = ({
	searchTerm = '',
	useAlgoliaAutocomplete = false,
	searchSuggestions,
}: Props) => {
	const { error, products, terms, loading, algoliaInsights, algoliaIndex } = useSuggestions(searchTerm, {
		algolia: useAlgoliaAutocomplete,
	});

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
