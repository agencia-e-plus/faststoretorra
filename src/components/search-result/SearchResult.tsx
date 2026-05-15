import { MatcherConfigSchema } from '../../sdk/matcher';
import { useDevice } from '../../hooks/useDevice';
import { ProductCardSealSchema, type ProductCardSeal } from '../common/product-card/seal';
import { ProductCardTimerSchema, type ProductCardTimer } from '../common/product-card/timer';
import { Section, SectionProps, SectionSchema } from '../ui/Section';
import { SEARCH_RESULT_MOCK } from './search-result.mock';
import { useSearchResultContext } from '../../hooks/useSearchResultContext';
import { Facet } from '../../hooks/usePLPContext';
import { DesktopFacets } from './facets';
import { ProductGallery } from './ProductGallery';
import { TitleSEO, type TextSEO } from './TitleSEO';
import { useEffect, useState } from 'react';

export interface SearchResultProps {
	sectionProps: SectionProps;
	seals?: ProductCardSeal[];
	timers?: ProductCardTimer[];
	/** Terceira miniatura em destaque (2 colunas) no mobile — espelha `showMosaicoMobile` da Deco. */
	showMosaicoMobile?: boolean;
	/** Botão “Carregar mais” em vez de paginação clássica — espelha `showInfiniteScroll` da Deco. */
	showInfiniteScroll?: boolean;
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

const TextSEOPLPEntrySchema: SchemaObject<TextSEO> = {
	type: 'object',
	title: 'Título SEO (PLP)',
	properties: {
		label: {
			type: 'string',
			title: 'Identificador',
			description:
				'Opcional. Se coincidir com o pathname atual (ex.: /nike), esta entrada é escolhida entre as que passaram nos matchers.',
		},
		matcherConfig: MatcherConfigSchema,
		title: {
			type: 'string',
			title: 'Título (H1)',
		},
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		showMore: {
			type: 'boolean',
			title: 'Esconder botão ver mais?',
			description:
				'Campo herdado da Deco; o “Ver mais” no mobile continua automático quando o HTML tem mais de 200 caracteres.',
		},
	},
};

export const SearchResult = (props: SearchResultProps) => {
	const { sectionProps, seals, timers, showMosaicoMobile = false, showInfiniteScroll = false, titlesSEOPLPs } = props;
	const { isLoading, products, totalCount, loadNextProducts } = useSearchResultContext();
	const { isMobile } = useDevice();
	const [showSkeleton, setShowSkeleton] = useState(true);
	// const id = useId();
	// const galleryId = `search-result-gallery-${id}`;

	useEffect(() => {
		if (!isLoading) setShowSkeleton(false);
	}, [isLoading]);

	const hasMore = totalCount > products.length;

	return (
		<>
			{/* <ModalBuy /> */}
			{/* {renderModalSimilars && <ModalSimilars />} */}
			{/* <CustomFilters path={path} customFilters={customFilters} /> */}
			<Section {...sectionProps} className="flex w-full justify-center px-4">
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
								{/* {floatingControls && device !== 'desktop' && (
										<FloatingControls
											selectedSort={selectedSort ?? 'release:desc'}
											sortOptions={sortOptions}
											filters={filters}
											pageInfo={pageInfo}
											url={url}
											isDepartment={isDepartment}
											isCollection={Boolean(isCollection)}
											categories={categories}
											filterNotDepartament={filterNotDepartament}
											isMobile={device !== 'desktop'}
											formattedFilters={formattedFilters}
											currentPath={path}
										/>
									)} */}
								<div className="mb-[19px] flex flex-col items-center gap-x-8 gap-y-2 lg:flex-row">
									<div className="flex w-full justify-between px-2 lg:px-0">
										<span className="text-neutral-0 font-lato text-sm">
											<strong>{totalCount}</strong> produtos encontrados
										</span>
										{/* <GallerySwitcher /> */}
									</div>
									{/* {(!floatingControls || device === 'desktop') && (
									<SearchControls
										selectedSort={selectedSort ?? 'release:desc'}
										sortOptions={sortOptions}
										filters={filters}
										pageInfo={pageInfo}
										url={url}
										isDepartment={isDepartment}
										isCollection={Boolean(isCollection)}
										categories={categories}
										filterNotDepartament={filterNotDepartament}
										formattedFilters={formattedFilters}
										currentPath={path}
									/>
								)} */}
								</div>

								<div className="border-neutral-3 mb-6 w-full border-b" />

								<div className="flex flex-col items-center gap-6">
									{/* <ProductGallery
									selectedSort={selectedSort}
									products={products}
									itemListName={listName}
									itemListId={listId}
									seals={seals}
									timers={timers}
									sort={selectedSort ?? ''}
									pageInfo={pageInfo}
									backgroundColors={backgroundColors}
									collectionId={isCollection ? isCollection[1] : undefined}
									showInfiniteScroll={showInfiniteScroll}
									showMosaicoMobile={showMosaicoMobile}
									device={device}
									pageType={pageType}
									renderModalBuy={renderModalBuy}
									renderModalSimilars={renderModalSimilars}
									isMobile={device !== 'desktop'}
									pixDiscount={pixDiscount}
									hidePixDiscountInShelf={hidePixDiscountInShelf}
									fuzzy={fuzzy}
									facets={selectedFacets}
									preload={preload}
								/> */}
									<ProductGallery
										seals={seals}
										timers={timers}
										showMosaicoMobile={showMosaicoMobile}
										isMobile={isMobile}
										// galleryId={galleryId}
									/>

									{showInfiniteScroll && hasMore ? (
										<div className="mt-[89px] flex justify-center">
											<button
												type="button"
												onClick={loadNextProducts}
												className="border-primary-700 text-neutral-0 font-lato hover:bg-neutral-3/20 rounded border bg-white px-6 py-2 text-sm font-bold"
											>
												Carregar mais
											</button>
										</div>
									) : null}
									{/* {!showInfiniteScroll && (
									<div className="mt-[89px] flex justify-center">
										<PaginationControls pageInfo={pageInfo} url={url} />
									</div>
								)} */}
								</div>
							</div>
						</div>
						{/* {search && (
						<InitialScroll
							delay={1000}
							containerQuery="html"
							elementQuery="#search-result-products"
							offset={{ desktop: -114, mobile: -143 }}
						/>
					)} */}
					</div>
				</div>

				{/* <SendEventOnLoad
					event={{
						name: 'view_item_list',
						params: {
							item_list_name: listName,
							item_list_id: listId,
							items: page.products?.map((product, index) =>
								mapProductToAnalyticsItem({
									...useOffer(product.offers),
									product,
									breadcrumbList: page.breadcrumb,
									index,
									item_list_name: listName,
									item_list_id: listId,
								}),
							),
						},
					}}
				/> */}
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
		showMosaicoMobile: {
			type: 'boolean',
			title: 'Mosaico no mobile',
			description: 'Terceira miniatura do grid em largura dupla.',
			default: false,
		},
		showInfiniteScroll: {
			type: 'boolean',
			title: 'Carregar mais',
			description: 'Exibe botão para carregar mais itens no lugar da paginação.',
			default: false,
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
