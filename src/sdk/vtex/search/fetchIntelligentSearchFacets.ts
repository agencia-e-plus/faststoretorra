import type { IStoreSelectedFacet, StoreSort } from '@faststore/core/api';
import {
	VtexIntelligentSearchHttpClient,
	type IntelligentSearchFacetsRequest,
	type IntelligentSearchSelectedFacet,
} from '../../../http-clients/vtex/intelligentSearch';
import type { IntelligentSearchFacet } from './types';

const SORT_MAP: Record<StoreSort, IntelligentSearchFacetsRequest['sort']> = {
	price_desc: 'price:desc',
	price_asc: 'price:asc',
	orders_desc: 'orders:desc',
	name_desc: 'name:desc',
	name_asc: 'name:asc',
	release_desc: 'release:desc',
	discount_desc: 'discount:desc',
	score_desc: 'score_desc',
};

const CROSS_SELLING_KEYS = new Set([
	'channel',
	'locale',
	'buy',
	'view',
	'similars',
	'viewAndBought',
	'accessories',
	'suggestions',
]);

const transformSelectedFacet = ({ key, value }: IntelligentSearchSelectedFacet): IntelligentSearchSelectedFacet[] => {
	if (key === 'price') {
		return [{ key, value: value.replace('-to-', ':') }];
	}

	if (CROSS_SELLING_KEYS.has(key)) {
		return [];
	}

	return [{ key, value }];
};

export type FetchIntelligentSearchFacetsArgs = {
	term?: string | null;
	selectedFacets?: IStoreSelectedFacet[] | null;
	sort?: StoreSort | null;
	first?: number | null;
	after?: string | null;
};

export type IntelligentSearchFacetsSearchArgs = Omit<IntelligentSearchFacetsRequest, 'sort'> & {
	sort?: StoreSort | null;
};

export const toIntelligentSearchFacetsRequest = ({
	term,
	selectedFacets,
	sort,
	first = 24,
	after = '0',
}: FetchIntelligentSearchFacetsArgs): IntelligentSearchFacetsRequest => {
	const pageSize = first ?? 24;
	const offset = Number(after ?? 0);

	return {
		query: term ?? undefined,
		page: Math.ceil(offset / pageSize) || 0,
		count: pageSize,
		sort: SORT_MAP[sort ?? 'score_desc'],
		selectedFacets: (selectedFacets ?? []).flatMap(transformSelectedFacet),
	};
};

const isRootFacet = (facet: IntelligentSearchFacet, isDepartment: boolean, isBrand: boolean) =>
	isDepartment ? facet.key === 'category-1' : isBrand ? facet.key === 'brand' : false;

export const filterIntelligentSearchFacets = (
	facets: IntelligentSearchFacet[],
	searchArgs: IntelligentSearchFacetsRequest,
): IntelligentSearchFacet[] => {
	const isCollectionPage = !searchArgs.query;
	const selectedFacets = searchArgs.selectedFacets ?? [];

	const isDepartment = selectedFacets.length ? selectedFacets[0].key === 'category-1' : false;
	const isBrand = selectedFacets.length ? selectedFacets[0].key === 'brand' : false;

	return facets.filter((facet) => !isCollectionPage || !isRootFacet(facet, isDepartment, isBrand));
};

export async function fetchIntelligentSearchFacets(
	args: FetchIntelligentSearchFacetsArgs,
): Promise<IntelligentSearchFacet[]> {
	const searchArgs = toIntelligentSearchFacetsRequest(args);
	const client = new VtexIntelligentSearchHttpClient();
	const { facets = [] } = await client.getFacets(searchArgs);

	return filterIntelligentSearchFacets(facets, searchArgs);
}
