import { useEffect, useMemo, useState } from 'react';
import { NextSeo } from 'next-seo';
import slugify from 'slugify';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { useSearchResultContext } from './SearchResultContext';
import { SearchResultSearchProps, SearchResultSearchPropsSchema } from '../../../sdk/vtex/search';
import { TitleSEO, TextSEOPLPEntrySchema, type TextSEO } from './TitleSEO';
import { getCategoriesFromBreadcrumb, sendViewItemListEvent } from '../../../sdk/analytics';
import { Breadcrumb } from '../../common/breadcrumb';
import { ProductGallery } from './ProductGallery';
import { EmptySearch, notFoundBannersPropertySchema, type NotFoundBannerItem } from './empty-search';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import { hasActivePlpFilters } from '../../../utils/hasActivePlpFilters';
import { ModalBuy } from '../../common/product-card/modal-buy';
import { ModalSimilars } from '../../common/product-card/similars-drawer';
import type { FilterSetup } from './filterSetup';
import { filterSetupPropertySchema } from './search-result-schemas';

export type { FilterSetup, FilterSetupConfig } from './filterSetup';

export interface SearchResultProps {
	sectionProps: SectionProps;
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
	} = props;
	const { isLoading, totalCount, products, selectedFacets } = useSearchResultContext();
	const breadcrumbList = useBreadcrumb();
	const [showSkeleton, setShowSkeleton] = useState(true);

	const listName = breadcrumbList?.itemListElement?.at(-1)?.name ?? '';
	const listId = slugify(listName, { lower: true });
	const hasFilters = useMemo(() => hasActivePlpFilters(selectedFacets), [selectedFacets]);
	const hasBreadcrumb = (breadcrumbList?.itemListElement?.length ?? 0) > 0;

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
				className="flex w-full justify-center"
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
					{totalCount > 0 && hasBreadcrumb ? (
						<div className="border-neutral-5 container-center mt-3 w-full border-t px-5 lg:px-0">
							<div className="flex justify-start">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>
						</div>
					) : null}
					<TitleSEO items={titlesSEOPLPs} />
					{(totalCount > 0 || products.length > 0) && (
						<ProductGallery
							filterSetup={filterSetup}
							floatingControls={floatingControls}
							renderModalBuy={renderModalBuy}
							renderSimilars={renderModalSimilars}
						/>
					)}
					{totalCount === 0 && !isLoading && <EmptySearch notFoundBanners={notFoundBanners} />}
				</div>
			</Section>
		</>
	);
};

export const SearchResultSchema: SchemaObject<SearchResultProps> = {
	type: 'object',
	title: 'Search Result - Lojas Torra',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		searchProps: SearchResultSearchPropsSchema,
		titlesSEOPLPs: {
			type: 'array',
			title: 'Títulos e textos SEO (PLP)',
			description:
				'Bloco de H1 + descrição HTML por página, com matchers (URL, data etc.). Prioriza a entrada cujo label coincide com o pathname.',
			items: TextSEOPLPEntrySchema,
		},
		notFoundBanners: notFoundBannersPropertySchema,
		filterSetup: filterSetupPropertySchema,
		floatingControls: {
			type: 'boolean',
			title: 'Controles flutuantes (mobile)',
			description: 'Barra fixa inferior no mobile com filtro, ordenação e layout da vitrine (paridade Deco).',
			default: true,
		},
		renderModalBuy: {
			type: 'boolean',
			title: 'Modal de compra (mobile)',
			description: 'Exibe o botão de sacola nos cards e o modal de compra rápida no mobile.',
			default: true,
		},
		renderModalSimilars: {
			type: 'boolean',
			title: 'Modal de similares',
			description: 'Exibe o botão "Ver mais cores" nos cards e o drawer lateral de produtos similares.',
			default: true,
		},
		// Migração CMS pendente: variant, CategoryFiltersMatcher,
		// title (shelf 404), products (shelf 404), backgroundColors, customPage,
		// filterNotDepartament, preload.
		// Algolia: searchProps.engine = 'algolia' na página /s (PLP categoria fica em vtex).
	},
};
