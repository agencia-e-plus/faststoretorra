import { useEffect, useMemo, useState } from 'react';
import { NextSeo } from 'next-seo';
import slugify from 'slugify';
import { ProductCardSealSchema, type ProductCardSeal } from '../../common/product-card/seal';
import { ProductCardTimerSchema, type ProductCardTimer } from '../../common/product-card/timer';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { SEARCH_RESULT_MOCK } from './search-result.mock';
import { useSearchResultContext } from './SearchResultContext';
import { SearchProps, SearchPropsSchema } from '../../../sdk/vtex/search';
import { TitleSEO, TextSEOPLPEntrySchema, type TextSEO } from './TitleSEO';
import { getCategoriesFromBreadcrumb, sendViewItemListEvent } from '../../../sdk/analytics';
import { Breadcrumb } from '../../common/breadcrumb';
import { ProductGallery } from './ProductGallery';
import { EmptySearch, notFoundBannersPropertySchema, type NotFoundBannerItem } from './empty-search';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import { hasActivePlpFilters } from '../../../utils/hasActivePlpFilters';
export interface SearchResultProps {
	sectionProps: SectionProps;
	/** Parâmetros de busca fixos para landing pages. Omitir em PLPs para usar a busca dinâmica da URL. */
	searchProps?: SearchProps;
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	titlesSEOPLPs?: TextSEO[];
	notFoundBanners?: NotFoundBannerItem[];
	floatingControls?: boolean;
}

export const SearchResult = (props: SearchResultProps) => {
	const { sectionProps, seals, timers, titlesSEOPLPs, notFoundBanners = [], floatingControls = true } = props;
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
			{/* <ModalBuy /> */}
			{/* {renderModalSimilars && <ModalSimilars />} */}
			<Section
				{...sectionProps}
				className="flex w-full justify-center px-4"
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
						<ProductGallery seals={seals} timers={timers} floatingControls={floatingControls} />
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
		sectionProps: SectionSchema,
		searchProps: {
			...SearchPropsSchema,
			title: 'Parâmetros de busca',
			description:
				'Define os produtos exibidos em landing pages (coleção, SKUs, IDs ou busca avançada). Em PLPs, deixe vazio para usar termo, filtros e paginação da URL.',
		},
		seals: {
			type: 'array',
			title: 'Selos',
			items: ProductCardSealSchema,
		},
		timers: {
			type: 'array',
			title: 'Cronômetros',
			items: ProductCardTimerSchema,
		},
		titlesSEOPLPs: {
			type: 'array',
			title: 'Títulos e textos SEO (PLP)',
			description:
				'Bloco de H1 + descrição HTML por página, com matchers (URL, data etc.). Prioriza a entrada cujo label coincide com o pathname.',
			items: TextSEOPLPEntrySchema,
		},
		notFoundBanners: notFoundBannersPropertySchema,
		floatingControls: {
			type: 'boolean',
			title: 'Controles flutuantes (mobile)',
			description: 'Barra fixa inferior no mobile com filtro, ordenação e layout da vitrine (paridade Deco).',
			default: true,
		},
		// Migração CMS pendente: filterSetup, variant, CategoryFiltersMatcher,
		// title (shelf 404), products (shelf 404), backgroundColors, customPage,
		// renderModalBuy, renderModalSimilars, filterNotDepartament, preload, algolia.
	},
};
