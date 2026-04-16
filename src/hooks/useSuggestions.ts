import { ClientSearchSuggestionsQueryQuery } from '@faststore/core/@generated/graphql';
import { useSuggestions_unstable } from '@faststore/core/experimental';

export type SuggestionsObject = ClientSearchSuggestionsQueryQuery['search']['suggestions'];
export type SuggestionProduct = SuggestionsObject['products'][number];
export type SuggestionTerm = SuggestionsObject['terms'][number];

export const useSuggestions = (searchTerm: string) => {
	const { data, error } = useSuggestions_unstable(searchTerm) as { data: ClientSearchSuggestionsQueryQuery; error: any };
	const { search } = data ?? {};
	const { suggestions } = search ?? {};
	const { products = [], terms = [] } = suggestions ?? {};

	console.log(search);

	return { error, products, terms, loading: !data && !error };
};

export const useProductPricing = ({ offers }: SuggestionProduct) => {
	const { offers: offersList = [] } = offers;
	if (offersList.length === 0) throw new Error('Não foi possível encontrar os preços do produto');
	const foundOffer = offersList.find((offer) => offer.availability === 'https://schema.org/InStock') ?? offersList[0];

	return { ...foundOffer };
};
