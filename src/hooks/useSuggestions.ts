import { ClientSearchSuggestionsQueryQuery } from '@faststore/core/api';
import { useSuggestions_unstable } from '@faststore/core/experimental';
import { isAlgoliaConfigured, isAlgoliaEnvEnabled } from '../sdk/algolia';
import { useAlgoliaSuggestions } from './useAlgoliaSuggestions';

export type SuggestionsObject = ClientSearchSuggestionsQueryQuery['search']['suggestions'];
export type SuggestionProduct = SuggestionsObject['products'][number];
export type SuggestionTerm = SuggestionsObject['terms'][number];

export type UseSuggestionsOptions = {
	/** When true (and Algolia is configured), uses Algolia + VTEX enrichment. */
	algolia?: boolean;
};

export const useIntelligentSearchSuggestions = (searchTerm: string) => {
	const { data, error } = useSuggestions_unstable(searchTerm) as {
		data: ClientSearchSuggestionsQueryQuery;
		error: Error | null;
	};
	const { search } = data ?? {};
	const { suggestions } = search ?? {};
	const { products = [], terms = [] } = suggestions ?? {};

	return {
		error,
		products,
		terms,
		loading: !data && !error,
		algoliaInsights: null,
		algoliaIndex: undefined as string | undefined,
	};
};

export const useSuggestions = (searchTerm: string, options?: UseSuggestionsOptions) => {
	const useAlgolia = Boolean(options?.algolia) && isAlgoliaConfigured() && isAlgoliaEnvEnabled();

	const algoliaResult = useAlgoliaSuggestions(useAlgolia ? searchTerm : '');
	const isResult = useIntelligentSearchSuggestions(useAlgolia ? '' : searchTerm);

	return useAlgolia ? algoliaResult : isResult;
};

export const useProductPricing = ({ offers }: SuggestionProduct) => {
	const { offers: offersList = [] } = offers;
	if (offersList.length === 0) throw new Error('Não foi possível encontrar os preços do produto');
	const foundOffer = offersList.find((offer) => offer.availability === 'https://schema.org/InStock') ?? offersList[0];

	return { ...foundOffer };
};
