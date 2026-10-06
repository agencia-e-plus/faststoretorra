import { useMemo, useRef } from 'react';
import { NextSeo } from 'next-seo';
import { useRouter } from 'next/router';
import slugify from 'slugify';
import { Section, SectionProps } from '../../ui/Section';
import { useSearchResultContext } from './SearchResultContext';
import { SearchResultSearchProps } from '../../../sdk/vtex/search';
import { TitleSEO, type TextSEO } from './TitleSEO';
import { getCategoriesFromBreadcrumb } from '../../../sdk/analytics';
import { useViewItemList } from '../../../sdk/analytics/useViewItemList';
import { SEARCH_RESULTS_LIST, getSearchTermFromPath, useSearchEvent } from '../../../sdk/analytics/useSearchEvent';
import { Breadcrumb } from '../../common/breadcrumb';
import { ProductGallery } from './ProductGallery';
import { EmptySearch, type NotFoundBannerItem } from './empty-search';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import { resolveSearchResultBreadcrumb } from '../../../hooks/resolveSearchResultBreadcrumb';
import { hasActivePlpFilters } from '../../../utils/hasActivePlpFilters';
import { ModalBuy } from '../../common/product-card/modal-buy';
import { ModalSimilars } from '../../common/product-card/similars-drawer';
import type { FilterSetup } from './filterSetup';
import type { PriceFilterMode } from '../../../sdk/vtex/search/priceFacet';
import { TopFilters } from './topFilters/TopFilters';
import type { TopFiltersConfig } from './topFilters/types';

export type { FilterSetup, FilterSetupConfig } from './filterSetup';
export type { TopFiltersConfig } from './topFilters/types';

export interface SearchResultProps {
	sectionProps: SectionProps;
	/**
	 * Motor de busca da vitrine. Definido no CMS (Com Algolia / Sem Algolia).
	 * Se omitido, `/s` usa Algolia (env ligado) e PLP de categoria usa VTEX.
	 */
	engine?: 'algolia' | 'vtex';
	/** Parâmetros de busca. Padrão: busca avançada (PLP/VTEX). Demais tipos para catálogo fixo em LPs. */
	searchProps?: SearchResultSearchProps;
	titlesSEOPLPs?: TextSEO[];
	notFoundBanners?: NotFoundBannerItem[];
	floatingControls?: boolean;
	renderModalBuy?: boolean;
	renderModalSimilars?: boolean;
	filterSetup?: FilterSetup[];
	/** Faixas originais da VTEX ou slider contínuo. Omissão = faixas. */
	priceFilter?: PriceFilterMode;
	skipLazyLoadingSection?: boolean;
	/**
	 * Destaca um atributo/facet (já existente na sidebar) no topo da página, com a mesma lógica
	 * de filtragem. Sem configuração, nada muda na PLP (regra 13).
	 */
	topFilters?: TopFiltersConfig[];
}

export const SearchResult = (props: SearchResultProps) => {
	const {
		sectionProps,
		titlesSEOPLPs,
		notFoundBanners = [],
		floatingControls = true,
		renderModalBuy = true,
		renderModalSimilars = true,
		filterSetup,
		priceFilter = 'ranges',
		searchProps,
		topFilters,
	} = props;
	const { asPath } = useRouter();
	const { isLoading, totalCount, products, selectedFacets, sort } = useSearchResultContext();
	const breadcrumbList = resolveSearchResultBreadcrumb(useBreadcrumb(), searchProps);
	const galleryRef = useRef<HTMLDivElement>(null);
	const searchTerm = useMemo(() => getSearchTermFromPath(asPath), [asPath]);
	const isSearchPage = searchTerm !== null;
	const breadcrumbListName = breadcrumbList?.itemListElement?.at(-1)?.name ?? '';
	const listName = isSearchPage ? SEARCH_RESULTS_LIST.name : breadcrumbListName;
	const listId = isSearchPage ? SEARCH_RESULTS_LIST.id : slugify(breadcrumbListName, { lower: true });
	useSearchEvent(searchTerm);
	const categories = useMemo(() => getCategoriesFromBreadcrumb({ breadcrumbList }), [breadcrumbList]);
	const listingKey = useMemo(
		() =>
			[
				asPath,
				sort,
				...selectedFacets.map((facet) => `${facet.key}:${facet.value}`).sort((a, b) => a.localeCompare(b)),
			].join('|'),
		[asPath, sort, selectedFacets],
	);
	useViewItemList(galleryRef, {
		products,
		listId,
		listName,
		categories,
		listingKey,
		isLoading,
	});
	const hasFilters = useMemo(() => hasActivePlpFilters(selectedFacets), [selectedFacets]);
	const hasBreadcrumb = (breadcrumbList?.itemListElement?.length ?? 0) > 0;
	const hasProducts = totalCount > 0 || products.length > 0;
	// Mantém a sidebar de filtros montada no refetch (fetchedPages zera e hasProducts
	// fica false por um instante) e quando o resultado filtrado vem vazio.
	const showProductGallery = hasProducts || hasFilters;
	// Skeleton de página inteira só quando ainda não há galeria (ex.: 1ª carga sem filtro).
	const showPageSkeleton = isLoading && !hasProducts && !showProductGallery;

	return (
		<>
			{hasFilters ? <NextSeo noindex nofollow /> : null}
			{renderModalBuy ? <ModalBuy /> : null}
			{renderModalSimilars ? <ModalSimilars /> : null}
			<Section {...sectionProps} className="z-normal flex w-full justify-center">
				<div className="flex w-full flex-col items-center gap-6">
					{hasBreadcrumb ? (
						<div className="border-neutral-5 container-center mt-3 w-full px-5 py-3 lg:px-0 lg:py-4">
							<div className="flex justify-start">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>
						</div>
					) : null}
					<TitleSEO items={titlesSEOPLPs} />
					<TopFilters config={topFilters} />
					<div ref={galleryRef} className="container-center w-full">
						{showPageSkeleton ? (
							<div
								className="a-skeleton mb-10 min-h-[50vh] w-full rounded"
								aria-busy="true"
								aria-label="Carregando produtos"
							/>
						) : null}
						{showProductGallery ? (
							<ProductGallery
								filterSetup={filterSetup}
								priceFilter={priceFilter}
								floatingControls={floatingControls}
								renderModalBuy={renderModalBuy}
								renderSimilars={renderModalSimilars}
								itemListId={listId}
								itemListName={listName}
								categories={categories}
							/>
						) : null}
					</div>
					{totalCount === 0 && !isLoading && <EmptySearch notFoundBanners={notFoundBanners} />}
				</div>
			</Section>
		</>
	);
};
