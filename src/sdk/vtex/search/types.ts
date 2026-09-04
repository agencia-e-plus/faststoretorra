export type IntelligentSearchFilterType = 'PRICERANGE' | 'TEXT' | 'NUMBER' | 'CATEGORYTREE' | 'DELIVERY';

export interface IntelligentSearchFacetValueBoolean {
	quantity: number;
	name: string;
	key: string;
	value: string;
	selected: boolean;
}

export interface IntelligentSearchFacetValueRange {
	range: {
		from: number;
		to: number;
	};
}

export interface IntelligentSearchFacet<T = IntelligentSearchFacetValueBoolean | IntelligentSearchFacetValueRange> {
	type: IntelligentSearchFilterType;
	name: string;
	hidden: boolean;
	values: T[];
	quantity?: number;
	key: string;
}

export type IntelligentSearchBreadcrumb = {
	href: string;
	name: string;
};

export interface IntelligentSearchFacetsResult {
	facets: IntelligentSearchFacet[];
	breadcrumb?: IntelligentSearchBreadcrumb | IntelligentSearchBreadcrumb[];
}
