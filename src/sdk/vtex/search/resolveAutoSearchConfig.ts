import type { ClientManyProductsQueryQueryVariables, IStoreSelectedFacet } from '@faststore/core/api';
import type { SearchState } from '@faststore/sdk';
import { isPLP, type PLPContext } from '@faststore/core';
import { getCmsSearchOverrides, getFlattenSelectedFacets, type SearchProps } from './index';

const DEFAULT_PLP_SORT = 'release_desc' as const;
const DEFAULT_ITEMS_PER_PAGE = 24;

export type VtexSearchDefaults = Partial<ClientManyProductsQueryQueryVariables>;

export type ResolvedAutoSearchConfig = {
	hasVtexDefaults: boolean;
	term: string;
	selectedFacets: ClientManyProductsQueryQueryVariables['selectedFacets'];
	sort: SearchState['sort'];
	itemsPerPage?: number;
};

const mergeSelectedFacets = (
	...groups: (ClientManyProductsQueryQueryVariables['selectedFacets'] | undefined)[]
): ClientManyProductsQueryQueryVariables['selectedFacets'] => {
	const seen = new Set<string>();
	const result: ClientManyProductsQueryQueryVariables['selectedFacets'] = [];

	for (const group of groups) {
		for (const facet of getFlattenSelectedFacets(group)) {
			const key = `${facet.key}:${facet.value}`;

			if (seen.has(key)) continue;

			seen.add(key);
			result.push(facet);
		}
	}

	return result;
};

/**
 * Mescla facets por `key`: o primeiro grupo tem prioridade; grupos seguintes
 * só preenchem chaves ainda ausentes. Permite multi-seleção dentro do mesmo grupo.
 */
export const mergeSelectedFacetsByKeyPriority = (
	...groups: (ClientManyProductsQueryQueryVariables['selectedFacets'] | undefined)[]
): IStoreSelectedFacet[] => {
	const byKey = new Map<string, IStoreSelectedFacet[]>();

	for (const group of groups) {
		for (const facet of getFlattenSelectedFacets(group)) {
			if (byKey.has(facet.key)) continue;

			byKey.set(
				facet.key,
				getFlattenSelectedFacets(group).filter((item) => item.key === facet.key),
			);
		}
	}

	return Array.from(byKey.values()).flat();
};

/**
 * Facet fixo do CMS (ex.: `personagem=homem aranha` numa landing) é só o ponto de partida:
 * quando o usuário marca outro valor da mesma `key`, o valor do CMS sai da busca. Sem isso a
 * VTEX faz OR entre os dois e a página continua mostrando o personagem base.
 * Facets da rota/coleção VTEX não são afetados.
 */
export const dropCmsFacetsOverriddenByUser = (
	selectedFacets: ClientManyProductsQueryQueryVariables['selectedFacets'],
	cmsFacets: ClientManyProductsQueryQueryVariables['selectedFacets'] | undefined,
	vtexFacets: ClientManyProductsQueryQueryVariables['selectedFacets'] | undefined,
	stateFacets: ClientManyProductsQueryQueryVariables['selectedFacets'] | undefined,
): IStoreSelectedFacet[] => {
	const facets = getFlattenSelectedFacets(selectedFacets);
	const id = (facet: IStoreSelectedFacet) => `${facet.key}:${facet.value}`;
	const cmsIds = new Set(getFlattenSelectedFacets(cmsFacets).map(id));
	const vtexIds = new Set(getFlattenSelectedFacets(vtexFacets).map(id));

	if (!cmsIds.size) return facets;

	const overriddenKeys = new Set(
		getFlattenSelectedFacets(stateFacets)
			.filter((facet) => !cmsIds.has(id(facet)) && !vtexIds.has(id(facet)))
			.map((facet) => facet.key),
	);

	if (!overriddenKeys.size) return facets;

	return facets.filter(
		(facet) => !(overriddenKeys.has(facet.key) && cmsIds.has(id(facet)) && !vtexIds.has(id(facet))),
	);
};

const getCollectionSelectedFacets =(plpContext?: PLPContext): IStoreSelectedFacet[] => {
	if (!plpContext || !isPLP(plpContext)) return [];

	return getFlattenSelectedFacets(plpContext.data?.collection?.meta?.selectedFacets);
};

/** Facets base da página: contexto PLP/URL primeiro; CMS só preenche chaves ausentes. */
export const getDefaultSelectedFacets = (searchProps?: SearchProps, plpContext?: PLPContext): IStoreSelectedFacet[] => {
	const cmsDefaults = getCmsSearchOverrides(searchProps) ?? {};

	return mergeSelectedFacetsByKeyPriority(getCollectionSelectedFacets(plpContext), cmsDefaults.selectedFacets);
};

/** Extrai facets e metadados de busca do contexto PLP (API VTEX / FastStore). */
export const getVtexSearchDefaults = (plpContext?: PLPContext): VtexSearchDefaults | undefined => {
	if (!plpContext || !isPLP(plpContext)) return undefined;

	const { data } = plpContext;
	const collectionFacets = data?.collection?.meta?.selectedFacets ?? [];

	return {
		selectedFacets: [
			...collectionFacets,
			{
				key: 'fuzzy',
				value: data?.search?.metadata?.fuzzy ?? 'auto',
			},
			{
				key: 'operator',
				value: data?.search?.metadata?.logicalOperator ?? 'and',
			},
		],
	};
};

export const hasUrlSortParam = (): boolean => {
	if (typeof window === 'undefined') return false;

	return new URLSearchParams(window.location.search).has('sort');
};

type ResolveAutoSearchConfigInput = {
	searchProps?: SearchProps;
	plpContext?: PLPContext;
	state: SearchState;
	itemsPerPage: number;
};

/**
 * Resolve configurações de busca no modo `auto`:
 * 1. Interações do usuário (URL / `useSearch`) — somadas por cima
 * 2. Contexto PLP/URL (coleção VTEX) — prioridade sobre CMS
 * 3. CMS (props) — fallback para chaves não definidas pelo contexto
 */
export const resolveAutoSearchConfig = ({
	searchProps,
	plpContext,
	state,
	itemsPerPage,
}: ResolveAutoSearchConfigInput): ResolvedAutoSearchConfig => {
	const cmsDefaults = getCmsSearchOverrides(searchProps) ?? {};
	const vtexDefaults = getVtexSearchDefaults(plpContext);
	const hasVtexDefaults = vtexDefaults !== undefined;
	const { selectedFacets: stateFacets, sort: stateSort, term: stateTerm } = state;

	const sort = (stateSort ?? cmsDefaults.sort ?? DEFAULT_PLP_SORT) as SearchState['sort'];

	// PLP/coleção: pageSize da vitrine (SearchProvider / 24), nunca CMS `first` (ex. 36).
	// `first` desalinha after/paginação SEO no HTML SSR (#31508).
	const resolvedItemsPerPage = hasVtexDefaults
		? itemsPerPage > 0
			? itemsPerPage
			: DEFAULT_ITEMS_PER_PAGE
		: (cmsDefaults.first ?? (itemsPerPage || DEFAULT_ITEMS_PER_PAGE));

	const term = stateTerm ?? cmsDefaults.term ?? vtexDefaults?.term ?? '';

	const contextualDefaults = mergeSelectedFacetsByKeyPriority(
		hasVtexDefaults ? vtexDefaults?.selectedFacets : undefined,
		cmsDefaults.selectedFacets,
	);

	const selectedFacets = dropCmsFacetsOverriddenByUser(
		mergeSelectedFacets(contextualDefaults, stateFacets),
		cmsDefaults.selectedFacets,
		hasVtexDefaults ? vtexDefaults?.selectedFacets : undefined,
		stateFacets,
	);

	return {
		hasVtexDefaults,
		term,
		selectedFacets,
		sort,
		itemsPerPage: resolvedItemsPerPage,
	};
};

export const getAutoSearchInitialState = (
	searchProps: SearchProps | undefined,
	plpContext?: PLPContext,
	currentSort?: SearchState['sort'],
	currentItemsPerPage?: number,
): Partial<{ sort: SearchState['sort']; itemsPerPage: number; selectedFacets: SearchState['selectedFacets'] }> => {
	const cmsDefaults = getCmsSearchOverrides(searchProps) ?? {};
	const hasVtexDefaults = getVtexSearchDefaults(plpContext) !== undefined;
	const hasUrlSort = hasUrlSortParam();

	const next: Partial<{
		sort: SearchState['sort'];
		itemsPerPage: number;
		selectedFacets: SearchState['selectedFacets'];
	}> = {};

	// Não aplicar CMS `first` na PLP — o gallery itemsPerPage (24) vem do SearchProvider.
	if (!hasVtexDefaults) {
		const itemsPerPage = cmsDefaults.first ?? currentItemsPerPage ?? DEFAULT_ITEMS_PER_PAGE;
		if (itemsPerPage) next.itemsPerPage = itemsPerPage;
	}

	if (!hasUrlSort) {
		next.sort = (cmsDefaults.sort ??
			(hasVtexDefaults ? currentSort : undefined) ??
			DEFAULT_PLP_SORT) as SearchState['sort'];
	}

	const defaultSelectedFacets = getDefaultSelectedFacets(searchProps, plpContext);

	if (defaultSelectedFacets.length) {
		next.selectedFacets = defaultSelectedFacets;
	}

	return next;
};
