import { useEffect, useMemo, useState } from 'react';
import { NextSeo } from 'next-seo';
import slugify from 'slugify';
import { Section, SectionProps } from '../../ui/Section';
import { useSearchResultContext } from './SearchResultContext';
import { SearchResultSearchProps } from '../../../sdk/vtex/search';
import { TitleSEO, type TextSEO } from './TitleSEO';
import { getCategoriesFromBreadcrumb, sendViewItemListEvent } from '../../../sdk/analytics';
import { Breadcrumb } from '../../common/breadcrumb';
import { ProductGallery } from './ProductGallery';
import { EmptySearch, type NotFoundBannerItem } from './empty-search';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import { resolveSearchResultBreadcrumb } from '../../../hooks/resolveSearchResultBreadcrumb';
import { hasActivePlpFilters } from '../../../utils/hasActivePlpFilters';
import { ModalBuy } from '../../common/product-card/modal-buy';
import { ModalSimilars } from '../../common/product-card/similars-drawer';
import type { FilterSetup } from './filterSetup';

export type { FilterSetup, FilterSetupConfig } from './filterSetup';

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
	skipLazyLoadingSection?: boolean;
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
		searchProps,
	} = props;
	const { isLoading, totalCount, products, selectedFacets } = useSearchResultContext();
	const breadcrumbList = resolveSearchResultBreadcrumb(useBreadcrumb(), searchProps);
	const [showSkeleton, setShowSkeleton] = useState(true);
	const listName = breadcrumbList?.itemListElement?.at(-1)?.name ?? '';
	const listId = slugify(listName, { lower: true });
	const hasFilters = useMemo(() => hasActivePlpFilters(selectedFacets), [selectedFacets]);
	const hasBreadcrumb = (breadcrumbList?.itemListElement?.length ?? 0) > 0;
	const hasProducts = totalCount > 0 || products.length > 0;

	useEffect(() => {
		if (!isLoading) setShowSkeleton(false);
	}, [isLoading]);

	return (
		<>
			{hasFilters ? <NextSeo noindex nofollow /> : null}
			{renderModalBuy ? <ModalBuy /> : null}
			{renderModalSimilars ? <ModalSimilars /> : null}
			<Section
				{...sectionProps}
				className="z-normal flex w-full justify-center"
				onLoad={() =>
					sendViewItemListEvent({
						products,
						listId,
						listName,
						categories: getCategoriesFromBreadcrumb({ breadcrumbList }),
					})
				}
			>
				<div className="flex w-full flex-col items-center gap-6">
					{hasBreadcrumb ? (
						<div className="border-neutral-5 container-center mt-3 w-full border-t px-5 py-3 lg:px-0 lg:py-4">
							<div className="flex justify-start">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>
						</div>
					) : null}
					<TitleSEO items={titlesSEOPLPs} />
					{showSkeleton && !hasProducts ? (
						<div
							className="a-skeleton container-center mb-10 min-h-[50vh] w-full rounded"
							aria-busy="true"
							aria-label="Carregando produtos"
						/>
					) : null}
					{hasProducts ? (
						<ProductGallery
							filterSetup={filterSetup}
							floatingControls={floatingControls}
							renderModalBuy={renderModalBuy}
							renderSimilars={renderModalSimilars}
						/>
					) : null}
					{totalCount === 0 && !isLoading && <EmptySearch notFoundBanners={notFoundBanners} />}
				</div>
			</Section>
		</>
	);
};
