import { useEffect, useState } from 'react';
import slugify from 'slugify';
import { ProductCardSealSchema, type ProductCardSeal } from '../common/product-card/seal';
import { ProductCardTimerSchema, type ProductCardTimer } from '../common/product-card/timer';
import { Section, SectionProps, SectionSchema } from '../ui/Section';
import { SEARCH_RESULT_MOCK } from './search-result.mock';
import { useSearchResultContext } from '../../hooks/useSearchResultContext';
import { Facet } from '../../hooks/usePLPContext';
import { DesktopFacets } from './facets';
import { ProductGallery } from './ProductGallery';
import { TitleSEO, TextSEOPLPEntrySchema, type TextSEO } from './TitleSEO';
import { SortSelectorDesktop } from './sort';
import { InfiniteScrollMessage } from './infinite-scroll/message';
import { InfiniteScrollNextButton } from './infinite-scroll/next';
import { getCategoriesFromBreadcrumb, sendViewItemListEvent } from '../../sdk/analytics';
// import { InfiniteScrollPrevButton } from './infinite-scroll/prev';

export interface SearchResultProps {
	sectionProps: SectionProps;
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	facets?: Facet[];
	titlesSEOPLPs?: TextSEO[];
	// --- Migração pendente (Deco `components/search/SearchResult.tsx` / `Result`) ---
	// filterSetup?: FilterSetup[];
	// variant?: 'aside' | 'drawer';
	// CategoryFiltersMatcher?: CategoryFiltersMatcher[];
	// notFoundBanners?: NotFoundBanners[];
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
	const { sectionProps, seals, timers, titlesSEOPLPs } = props;
	const { isLoading, totalCount, products, breadcrumbList } = useSearchResultContext();
	const [showSkeleton, setShowSkeleton] = useState(true);

	const listName = breadcrumbList.itemListElement.at(-1)?.name ?? '';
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
				<div
					data-show-skeleton={showSkeleton ? '' : undefined}
					className="container-center data-show-skeleton:skeleton data-show-skeleton:*:opacity-0"
				>
					<div className="flex flex-col items-center lg:block">
						<TitleSEO items={titlesSEOPLPs} />
						<div className="flex w-full flex-row gap-8 max-lg:px-2" id="search-result-products">
							{/* Desktop only */}
							<DesktopFacets />
							<div data-show-skeleton={isLoading ? '' : undefined} className="flex grow flex-col">
								<div className="mb-[19px] flex flex-col items-center gap-x-8 gap-y-2 lg:flex-row">
									<div className="flex w-full items-center justify-between gap-3 px-2 lg:px-0">
										<span className="text-neutral-0 font-lato text-sm">
											<strong>{totalCount}</strong> produtos encontrados
										</span>
										<SortSelectorDesktop />
									</div>
								</div>

								<div className="border-neutral-3 mb-6 w-full border-b" />

								<div className="flex flex-col items-center gap-6">
									{/* <InfiniteScrollPrevButton /> */}

									<ProductGallery seals={seals} timers={timers} />

									<InfiniteScrollMessage />

									<InfiniteScrollNextButton />
								</div>
							</div>
						</div>
					</div>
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
		// Migração CMS pendente: filterSetup, variant, CategoryFiltersMatcher,
		// notFoundBanners, title (shelf 404), products (shelf 404), backgroundColors, customPage,
		// floatingControls, renderModalBuy, renderModalSimilars, filterNotDepartament, preload, algolia.
	},
};
