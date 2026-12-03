import { useMemo, type ReactElement } from 'react';
import { NextSeo } from 'next-seo';
import { useRouter } from 'next/router';
import { useSearchResultContext } from './SearchResultContext';
import { ProductCard } from '../../common/product-card';
import { DesktopFacets } from './facets';
import { GallerySwitcher, useGalleryColsLayout } from './GallerySwitcher';
import { SortSelectorDesktop } from './sort';
import { InfiniteScrollMessage } from './infinite-scroll/message';
import { InfiniteScrollNextButton } from './infinite-scroll/next';
import { InfiniteScrollPrevButton } from './infinite-scroll/prev';
import { GalleryLayoutProvider, useGalleryLayout } from './GalleryLayoutContext';
import { FloatingControls } from './FloatingControls';
import { useDevice } from '../../../hooks/useDevice';
import type { FilterSetup } from './filterSetup';
import type { PriceFilterMode } from '../../../sdk/vtex/search/priceFacet';
import { getAlgoliaHitInsight } from '../../../sdk/algolia';
import { storeUrl } from '../../../../discovery.config';
import { getPlpTotalPages } from '../../../sdk/search/plpPagination';
import { getSearchPageHref } from '../../../sdk/search/searchPageUrl';

const STORE_URL = String(storeUrl || '').replace(/\/$/, '');

export interface ProductGalleryProps {
	filterSetup?: FilterSetup[];
	priceFilter?: PriceFilterMode;
	floatingControls?: boolean;
	renderModalBuy?: boolean;
	renderSimilars?: boolean;
	itemListId?: string;
	itemListName?: string;
	categories?: string[];
}

const GALLERY_SKELETON_COUNT = 8;

/** Atributos de clique do Activity Flow (VTEX) no card; posição começa em 1. */
const getActivityFlowProductProps = (
	product: { id: string; isVariantOf?: { productGroupID?: string | null } | null },
	index: number,
	searchId?: string,
) => {
	const productId = product.isVariantOf?.productGroupID || product.id;
	if (!searchId || !productId) return {};

	return {
		'data-af-element': 'search-result',
		'data-af-onclick': true,
		'data-af-search-id': searchId,
		'data-af-product-position': index + 1,
		'data-af-product-id': productId,
	};
};
/** Mesma moldura 4:5 do ProductCard (DEFAULT 320×400). */
const SKELETON_IMAGE_ASPECT = '320 / 400';

const ProductCardSkeleton = () => (
	<div
		className="desktop:col-auto flex h-full w-full min-w-0 group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
		aria-hidden
	>
		<div className="flex h-full w-full flex-col overflow-hidden rounded-b-[6px]">
			<div
				className="bg-neutral-3 relative w-full overflow-hidden"
				style={{ aspectRatio: SKELETON_IMAGE_ASPECT }}
			>
				<div className="a-skeleton absolute inset-0" />
				<div className="absolute top-[10px] right-[15px] z-10">
					<div className="a-skeleton h-[34px] w-[34px] rounded-full" />
				</div>
				<div className="absolute bottom-0 z-10 flex w-full flex-col items-center gap-2 bg-white/80 px-2 py-4">
					<div className="flex items-center justify-center gap-2">
						<div className="a-skeleton h-[35px] w-[35px] rounded-sm" />
						<div className="a-skeleton h-[35px] w-[35px] rounded-sm" />
						<div className="a-skeleton h-[35px] w-[35px] rounded-sm" />
					</div>
					<div className="a-skeleton h-3.5 w-32 rounded" />
				</div>
			</div>
			<div className="a-skeleton h-[30px] w-full lg:h-[34px]" />
			<div className="relative flex flex-1 flex-col">
				<div className="mt-4 flex h-[50px] flex-col justify-start gap-2">
					<div className="a-skeleton h-4 w-full rounded" />
					<div className="a-skeleton h-4 w-[85%] rounded" />
				</div>
				<div className="mt-1 flex flex-col gap-1.5">
					<div className="a-skeleton h-5 w-[72px] rounded" />
					<div className="flex items-center gap-2">
						<div className="a-skeleton h-[15px] w-[21px] shrink-0 rounded-sm" />
						<div className="a-skeleton h-3.5 w-40 rounded" />
					</div>
				</div>
			</div>
		</div>
	</div>
);

const PAGINATION_WINDOW = 2;

/**
 * Storefront patch (AJ-01, SEO): paginação com links `?page=N` reais no HTML do servidor, para
 * crawlers descobrirem as páginas seguintes. Mostra a janela ao redor da página atual, além da
 * primeira e da última; a página 1 aponta para a URL sem `page`.
 */
const SearchPagination = ({
	pathForSeo,
	currentPage,
	itemsPerPage,
	totalCount,
}: {
	/** Pathname (+ sort SEO se houver), sem facets sujos da materialização do SDK. */
	pathForSeo: string;
	currentPage: number;
	itemsPerPage: number;
	totalCount: number;
}) => {
	const totalPages = getPlpTotalPages(totalCount, itemsPerPage);
	if (totalPages <= 1) return null;

	const linkClass = 'text-neutral-0 font-lato rounded border border-neutral-3 px-3 py-1 text-sm hover:underline';
	const currentClass = 'bg-primary-700 border-primary-700 text-white';

	const items: ReactElement[] = [];
	let previousShown = -1;
	for (let index = 0; index < totalPages; index++) {
		const isEdge = index === 0 || index === totalPages - 1;
		if (!isEdge && Math.abs(index - currentPage) > PAGINATION_WINDOW) continue;
		if (previousShown >= 0 && index - previousShown > 1) {
			items.push(
				<span key={`gap-${index}`} aria-hidden className="text-neutral-0 px-1 text-sm">
					…
				</span>,
			);
		}
		items.push(
			<a
				key={`page-${index}`}
				href={getSearchPageHref(pathForSeo, index)}
				aria-current={index === currentPage ? 'page' : undefined}
				className={`${linkClass} ${index === currentPage ? currentClass : ''}`}
			>
				{index + 1}
			</a>,
		);
		previousShown = index;
	}

	return (
		<nav aria-label="Paginação" className="flex w-full flex-wrap items-center justify-center gap-2">
			{currentPage > 0 ? (
				<a href={getSearchPageHref(pathForSeo, currentPage - 1)} className={linkClass}>
					Anterior
				</a>
			) : null}
			{items}
			{currentPage < totalPages - 1 ? (
				<a href={getSearchPageHref(pathForSeo, currentPage + 1)} className={linkClass}>
					Próxima
				</a>
			) : null}
		</nav>
	);
};

const ProductGalleryContent = ({
	filterSetup,
	priceFilter = 'ranges',
	floatingControls = true,
	renderModalBuy = false,
	renderSimilars = true,
	itemListId = '',
	itemListName = '',
	categories = [],
}: ProductGalleryProps) => {
	const { asPath } = useRouter();
	const {
		products,
		totalCount,
		isLoading,
		enableInfiniteScroll,
		algoliaInsights,
		searchEngine,
		searchId,
		productSearchIds,
		hasNextPage,
		hasPreviousPage,
		nextPage,
		prevPage,
		currentPage,
		itemsPerPage,
	} = useSearchResultContext();
	// Path SEO limpo: replaceState do SDK não atualiza asPath/query; canonical e links
	// devem seguir currentPage (estado), não router.query.page (#31508).
	const pathForSeo = useMemo(() => {
		const url = new URL(asPath, 'http://localhost');
		const sort = url.searchParams.get('sort');
		const clean = new URL(url.pathname, 'http://localhost');
		if (sort) clean.searchParams.set('sort', sort);
		return `${clean.pathname}${clean.search}`;
	}, [asPath]);
	const canonicalHref = STORE_URL ? `${STORE_URL}${getSearchPageHref(pathForSeo, currentPage)}` : undefined;
	const paginationLinkTags = [
		...(hasPreviousPage ? [{ rel: 'prev' as const, href: getSearchPageHref(pathForSeo, prevPage) }] : []),
		...(hasNextPage ? [{ rel: 'next' as const, href: getSearchPageHref(pathForSeo, nextPage) }] : []),
	];
	const { colsLayout, colsQuantity, setGalleryColsQuantity } = useGalleryColsLayout();
	const { mobileColsLayout, mosaicoMobile } = useGalleryLayout();
	const { isMobile, isLoading: isDeviceLoading } = useDevice();

	const isMobileViewport = !isDeviceLoading && isMobile;
	const galleryMosaicoMobile = isMobileViewport && mosaicoMobile;
	const galleryMobileCols = isMobileViewport ? mobileColsLayout : 'cols-2';
	const isMobileListLayout = isMobileViewport && mobileColsLayout === 'cols-1';
	const galleryColsLayout = isMobileListLayout ? 'cols-1' : colsLayout;
	const showGridSkeleton = products.length === 0 && (isLoading || totalCount > 0);

	return (
		<div
			className="flex w-full flex-row gap-8 max-lg:px-2"
			id="search-result-products"
			{...(algoliaInsights?.indexName ? { 'data-insights-index': algoliaInsights.indexName } : {})}
		>
			{canonicalHref || paginationLinkTags.length > 0 ? (
				<NextSeo canonical={canonicalHref} additionalLinkTags={paginationLinkTags} />
			) : null}
			<DesktopFacets filterSetup={filterSetup} priceFilter={priceFilter} />
			<div className="flex min-w-0 flex-1 flex-col">
				<div className="mb-[19px] flex flex-col items-center gap-x-8 gap-y-2 lg:flex-row">
					<div className="flex w-full justify-between px-2 lg:px-0">
						<span className="text-neutral-0 font-lato text-sm">
							{showGridSkeleton ? (
								<span className="a-skeleton inline-block h-4 w-40 rounded align-middle" aria-hidden />
							) : (
								<>
									<strong>{totalCount}</strong> produtos encontrados
								</>
							)}
						</span>
						<GallerySwitcher colsQuantity={colsQuantity} onChange={setGalleryColsQuantity} />
					</div>
					<SortSelectorDesktop />
				</div>

				<div className="border-neutral-3 mb-6 w-full border-b" />

				<div className="flex w-full flex-col items-center gap-6">
					{enableInfiniteScroll && !showGridSkeleton ? <InfiniteScrollPrevButton /> : null}
					<div
						className="group/gallery search-result-gallery desktop:gap-3 desktop:gap-y-5 desktop:data-[cols-layout=cols-3]:grid-cols-3 desktop:data-[cols-layout=cols-4]:grid-cols-4 relative grid w-full grid-cols-2 items-stretch gap-2 gap-y-6 data-[cols-layout=cols-1]:grid-cols-1 data-[mobile-cols=cols-1]:grid-cols-1"
						data-cols-layout={galleryColsLayout}
						data-mobile-cols={galleryMobileCols}
						data-mosaico-mobile={galleryMosaicoMobile ? 'true' : 'false'}
						data-search-engine={searchEngine}
						// Activity Flow (VTEX): impressões da vitrine de resultados no painel de busca.
						data-af-element={searchId ? 'search-result' : undefined}
						data-af-onimpression={searchId ? true : undefined}
						data-af-search-id={searchId}
						aria-busy={showGridSkeleton || undefined}
						aria-label={showGridSkeleton ? 'Carregando produtos' : undefined}
					>
						{showGridSkeleton
							? Array.from({ length: GALLERY_SKELETON_COUNT }, (_, index) => (
									<ProductCardSkeleton key={`gallery-skeleton-${index}`} />
								))
							: products.map((product, index) => (
									<div
										key={product.id}
										className="desktop:col-auto flex h-full group-data-[mosaico-mobile=true]/gallery:nth-[3n]:col-span-2"
									>
										<ProductCard
											product={product}
											index={index}
											preload={index === 0}
											renderSimilars={renderSimilars}
											renderModalBuy={renderModalBuy}
											selectItemList={
												itemListId || itemListName
													? { id: itemListId, name: itemListName, categories }
													: undefined
											}
											algoliaHit={getAlgoliaHitInsight(algoliaInsights, index)}
											{...getActivityFlowProductProps(product, index, productSearchIds[index])}
										/>
									</div>
								))}
					</div>

					{enableInfiniteScroll && !showGridSkeleton ? (
						<>
							<InfiniteScrollMessage />
							<InfiniteScrollNextButton />
						</>
					) : null}

					{!showGridSkeleton ? (
						<SearchPagination
							pathForSeo={pathForSeo}
							currentPage={currentPage}
							itemsPerPage={itemsPerPage}
							totalCount={totalCount}
						/>
					) : null}
				</div>
			</div>

			{floatingControls ? <FloatingControls filterSetup={filterSetup} priceFilter={priceFilter} /> : null}
		</div>
	);
};

export const ProductGallery = (props: ProductGalleryProps) => {
	return (
		<GalleryLayoutProvider>
			<ProductGalleryContent {...props} />
		</GalleryLayoutProvider>
	);
};
