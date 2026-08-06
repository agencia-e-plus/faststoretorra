export interface AlgoliaHitInsight {
	objectId: string;
	queryId: string;
	position: number;
}

export interface AlgoliaInsights {
	indexName: string;
	queryId: string;
	hits: AlgoliaHitInsight[];
}

/** Minimal shape of an indexed product hit used for ranking + enrichment. */
export interface AlgoliaProductHit {
	objectID: string;
	productID: string;
	inProductGroupWithID?: string;
	available?: boolean;
	name?: string;
}

export interface AlgoliaSuggestionTerm {
	value: string;
	hits?: number;
}

export interface AlgoliaSuggestionsResult {
	terms: AlgoliaSuggestionTerm[];
	hits: AlgoliaProductHit[];
	queryId: string;
	indexName: string;
}

export interface AlgoliaListingResult {
	hits: AlgoliaProductHit[];
	facets: Record<string, Record<string, number>>;
	queryId: string;
	indexName: string;
	nbHits: number;
	page: number;
	nbPages: number;
	hitsPerPage: number;
}
