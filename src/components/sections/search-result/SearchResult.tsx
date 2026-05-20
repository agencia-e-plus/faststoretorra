import { useEffect, useState } from 'react';
import slugify from 'slugify';
import { ProductCardSealSchema, type ProductCardSeal } from '../../common/product-card/seal';
import { ProductCardTimerSchema, type ProductCardTimer } from '../../common/product-card/timer';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { SEARCH_RESULT_MOCK } from './search-result.mock';
import { useSearchResultContext } from '../../../hooks/useSearchResultContext';
import { Facet } from '../../../hooks/usePLPContext';
import { TitleSEO, TextSEOPLPEntrySchema, type TextSEO } from './TitleSEO';
import { getCategoriesFromBreadcrumb, sendViewItemListEvent } from '../../../sdk/analytics';
import { ProductGallery } from './ProductGallery';
import { EmptySearch, notFoundBannersPropertySchema, type NotFoundBannerItem } from './empty-search';
export interface SearchResultProps {
	sectionProps: SectionProps;
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	facets?: Facet[];
	titlesSEOPLPs?: TextSEO[];
	notFoundBanners?: NotFoundBannerItem[];
	// --- Migração pendente (Deco `components/search/SearchResult.tsx` / `Result`) ---
	// filterSetup?: FilterSetup[];
	// variant?: 'aside' | 'drawer';
	// CategoryFiltersMatcher?: CategoryFiltersMatcher[];
	// /** Shelf “busca não encontrada” */
	// title?: string;
	// products?: Product[] | null;
	// backgroundColors?: ButtonColorsProps;
	// customPage?: boolean;
	// isCollection?: string[];
	// floatingControls?: boolean;
	// renderModalBuy?: boolean;
	// renderModalSimilars?: boolean;
	// filterNotDepartament?: boolean;
	// preload?: boolean;
	// algolia?: boolean;
	// page?: ProductListingPage;
	// selectedSort?: string | null;
	// path?: string;
	// categories?: string[];
	// formattedFilters?: {
	// 	selectedLabels?: FilterToggleValueWithCategory[];
	// };
	// fuzzy?: 'enabled';
}

export const SearchResult = (props: SearchResultProps) => {
	const { sectionProps, seals, timers, titlesSEOPLPs, notFoundBanners = [] } = props;
	const { isLoading, totalCount, products, breadcrumbList } = useSearchResultContext();
	const [showSkeleton, setShowSkeleton] = useState(true);

	const listName = breadcrumbList?.itemListElement?.at(-1)?.name ?? '';
	const listId = slugify(listName, { lower: true });

	useEffect(() => {
		if (!isLoading) setShowSkeleton(false);
	}, [isLoading]);

	return (
		<>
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
						categories: getCategoriesFromBreadcrumb(breadcrumbList),
					})
				}
			>
				<div className="flex w-full flex-col items-center gap-6">
					<TitleSEO items={titlesSEOPLPs} />
					{totalCount > 0 && <ProductGallery seals={seals} timers={timers} />}
					{totalCount === 0 && !isLoading && <EmptySearch notFoundBanners={notFoundBanners} />}
				</div>
			</Section>
		</>
	);
};

export const SearchResultSchema: SchemaObject<SearchResultProps> = {
	type: 'object',
	title: 'Search Result - Lojas Torra',
	default: SEARCH_RESULT_MOCK,
	properties: {
		sectionProps: SectionSchema,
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
		// Migração CMS pendente: filterSetup, variant, CategoryFiltersMatcher,
		// title (shelf 404), products (shelf 404), backgroundColors, customPage,
		// floatingControls, renderModalBuy, renderModalSimilars, filterNotDepartament, preload, algolia.
	},
};
