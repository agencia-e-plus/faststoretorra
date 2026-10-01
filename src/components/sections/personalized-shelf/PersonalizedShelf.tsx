import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { usePDP } from '@faststore/core';
import type { IStoreSelectedFacet } from '@faststore/core/api';

import { useProducts } from '../../../hooks/useProducts';
import { useCrossSellingIds } from '../../../hooks/useCrossSellingProducts';
import { useDevice } from '../../../hooks/useDevice';
import { sendAddToWishlistEvent } from '../../../sdk/analytics';
import { useShelfItemList } from '../../../sdk/analytics/useShelfItemList';
import { getViewedProductIds, type ViewedProductsOrder } from '../../../sdk/navigation-history';
import type { SearchProps } from '../../../sdk/vtex/search';
import type { Product } from '../../../sdk/vtex/product';
import { ProductCard } from '../../common/product-card';
import { Icon } from '../../ui/Icon';
import { Section, SectionProps } from '../../ui/Section';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

export type PersonalizedShelfPage = 'all' | 'home' | 'pdp' | 'plp' | 'search';

export type PersonalizedShelfFallbackType =
	| 'similars'
	| 'whosawalsosaw'
	| 'whoboughtalsobought'
	| 'category'
	| 'cluster'
	| 'bestsellers'
	| 'none';

export interface PersonalizedShelfFallback {
	type?: PersonalizedShelfFallbackType;
	/** Usado quando `type === 'cluster'` */
	clusterId?: string;
	/** Título exibido quando a vitrine mostra o fallback (primeira sessão) */
	title?: string;
}

export interface PersonalizedShelfProps {
	sectionProps?: SectionProps;
	title?: string;
	pages?: PersonalizedShelfPage[];
	urls?: string[];
	order?: ViewedProductsOrder;
	quantity?: number;
	carousel?: boolean;
	excludeCurrentProduct?: boolean;
	fallback?: PersonalizedShelfFallback;
	itemListId?: string;
	itemListName?: string;
}

const getPageType = (pathname: string): Exclude<PersonalizedShelfPage, 'all'> => {
	if (pathname === '/' || pathname === '') return 'home';
	if (/\/p\/?$/.test(pathname)) return 'pdp';
	if (pathname === '/s' || pathname.startsWith('/s/')) return 'search';
	return 'plp';
};

const normalizePath = (path: string) => {
	const clean =
		path
			.trim()
			.replace(/^https?:\/\/[^/]+/, '')
			.split(/[?#]/)[0] ?? '';
	if (!clean) return '/';
	return (clean.startsWith('/') ? clean : `/${clean}`).replace(/(.)\/$/, '$1');
};

/** `/promo` = exato; `/roupas/*` = prefixo. */
const matchesUrl = (pathname: string, pattern: string) => {
	const normalized = normalizePath(pattern.replace(/\*$/, ''));
	if (pattern.trim().endsWith('*'))
		return pathname === normalized || pathname.startsWith(`${normalized.replace(/\/$/, '')}/`);
	return pathname === normalized;
};

export const shouldRenderOnPath = (pathname: string, pages?: PersonalizedShelfPage[], urls?: string[]) => {
	const path = normalizePath(pathname);
	const validUrls = (urls ?? []).filter((url) => url?.trim());
	const validPages = pages ?? [];

	// Sem nenhuma regra configurada → exibe em todas as páginas.
	if (validPages.length === 0 && validUrls.length === 0) return true;
	if (validPages.includes('all')) return true;
	if (validPages.includes(getPageType(path))) return true;

	return validUrls.some((url) => matchesUrl(path, url));
};

interface PDPData {
	data?: {
		product?: {
			isVariantOf?: { productGroupID?: string };
			breadcrumbList?: { itemListElement?: Array<{ item?: string; position?: number }> };
		};
	};
}

/** Facets de categoria (`category-1`, `category-2`...) a partir do breadcrumb do produto. */
const getCategoryFacets = (breadcrumb?: Array<{ item?: string; position?: number }>): IStoreSelectedFacet[] => {
	const items = [...(breadcrumb ?? [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
	// O último item do breadcrumb é o próprio produto.
	const categoryPath = items.length > 1 ? items[items.length - 2]?.item : undefined;
	if (!categoryPath) return [];

	return normalizePath(categoryPath)
		.split('/')
		.filter(Boolean)
		.map((slug, index) => ({ key: `category-${index + 1}`, value: slug }));
};

const sortByIds = (products: Product[], ids: string[]) =>
	[...products].sort((a, b) => ids.indexOf(a.isVariantOf.productGroupID) - ids.indexOf(b.isVariantOf.productGroupID));

export const PersonalizedShelf = (props: PersonalizedShelfProps) => {
	const {
		sectionProps,
		title,
		pages,
		urls,
		order = 'mostViewed',
		quantity = 8,
		carousel = true,
		excludeCurrentProduct = true,
		fallback,
		itemListId,
		itemListName,
	} = props;

	const limit = Math.max(1, Math.min(quantity, 50));
	const fallbackType = fallback?.type ?? 'bestsellers';

	// Histórico e URL só existem no browser: a seção resolve tudo após a montagem.
	const [mounted, setMounted] = useState(false);
	const [pathname, setPathname] = useState('/');
	useEffect(() => {
		setPathname(window.location.pathname);
		setMounted(true);
	}, []);

	const { data } = (usePDP() ?? {}) as PDPData;
	const isPdp = mounted && getPageType(normalizePath(pathname)) === 'pdp';
	const currentProduct = isPdp ? data?.product : undefined;
	const currentProductId = currentProduct?.isVariantOf?.productGroupID;

	const visible = mounted && shouldRenderOnPath(pathname, pages, urls);

	const historyIds = useMemo(() => {
		if (!visible) return [];
		return getViewedProductIds(order, excludeCurrentProduct && currentProductId ? [currentProductId] : []).slice(
			0,
			limit,
		);
	}, [visible, order, excludeCurrentProduct, currentProductId, limit]);

	const hasHistory = historyIds.length > 0;
	const useFallback = visible && !hasHistory && fallbackType !== 'none';

	// Fallbacks que dependem do produto atual (PDP); fora da PDP caem para "mais vendidos".
	const isCrossSellingFallback =
		fallbackType === 'similars' || fallbackType === 'whosawalsosaw' || fallbackType === 'whoboughtalsobought';
	const categoryFacets = getCategoryFacets(currentProduct?.breadcrumbList?.itemListElement);
	const canUseProductFallback = !!currentProductId;
	const wantsCrossSelling = useFallback && isCrossSellingFallback && canUseProductFallback;

	const { ids: crossSellingIds, isLoading: isCrossSellingLoading } = useCrossSellingIds(
		isCrossSellingFallback ? (fallbackType as 'similars') : 'similars',
		currentProductId ? ({ isVariantOf: { productGroupID: currentProductId } } as Product) : undefined,
		wantsCrossSelling,
	);
	const crossIds = crossSellingIds.filter((id: string) => id !== currentProductId).slice(0, limit);

	// Sem cross-selling cadastrado para o produto → mesma categoria → mais vendidos.
	const effectiveFallback: PersonalizedShelfFallbackType = (() => {
		if (isCrossSellingFallback) {
			if (!canUseProductFallback) return 'bestsellers';
			if (isCrossSellingLoading || crossIds.length > 0) return fallbackType;
			return categoryFacets.length > 0 ? 'category' : 'bestsellers';
		}
		if (fallbackType === 'category' && categoryFacets.length === 0) return 'bestsellers';
		if (fallbackType === 'cluster' && !fallback?.clusterId) return 'bestsellers';
		return fallbackType;
	})();

	const searchProps: SearchProps | undefined = useMemo(() => {
		if (!visible) return undefined;
		if (hasHistory) return { type: 'products', products: historyIds, first: limit };
		if (!useFallback) return undefined;

		switch (effectiveFallback) {
			case 'similars':
			case 'whosawalsosaw':
			case 'whoboughtalsobought':
				if (isCrossSellingLoading) return undefined;
				return { type: 'products', products: crossIds, first: limit };
			case 'category':
				return { type: 'advanced', selectedFacets: categoryFacets, first: limit + 1, sort: 'orders_desc' };
			case 'cluster':
				return { type: 'cluster', clusterId: fallback?.clusterId ?? '', first: limit, sort: 'orders_desc' };
			default:
				return { type: 'advanced', first: limit + 1, sort: 'orders_desc' };
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		visible,
		hasHistory,
		historyIds.join(','),
		useFallback,
		effectiveFallback,
		isCrossSellingLoading,
		crossIds.join(','),
		JSON.stringify(categoryFacets),
		fallback?.clusterId,
		limit,
	]);

	const { products: rawProducts } = useProducts(searchProps, { doNotRun: !searchProps });

	const products = useMemo(() => {
		const ordered = hasHistory
			? sortByIds(rawProducts, historyIds)
			: isCrossSellingFallback && effectiveFallback === fallbackType && crossIds.length > 0
				? sortByIds(rawProducts, crossIds)
				: rawProducts;
		return ordered
			.filter((product) => !(excludeCurrentProduct && product.isVariantOf?.productGroupID === currentProductId))
			.slice(0, limit);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		rawProducts,
		hasHistory,
		effectiveFallback,
		historyIds.join(','),
		crossIds.join(','),
		excludeCurrentProduct,
		currentProductId,
		limit,
	]);

	const displayTitle = !hasHistory && fallback?.title ? fallback.title : title;

	const { isMobile } = useDevice();
	const id = useId();
	const shelfRef = useRef<HTMLDivElement>(null);
	const itemList = useShelfItemList(shelfRef, products, {
		id: itemListId,
		name: itemListName,
		title: displayTitle,
		fallbackId: 'personalized_shelf',
		fallbackName: 'Vitrine Personalizada',
	});

	if (!visible || products.length === 0) return null;

	const renderCard = (product: Product, index: number) => (
		<ProductCard
			product={product}
			index={index}
			selectItemList={itemList}
			onWishlistAdd={() =>
				sendAddToWishlistEvent({
					product,
					index,
					item_list_id: itemList.id,
					item_list_name: itemList.name,
				})
			}
		/>
	);

	const itemsPerPage = isMobile ? 1 : 4;
	const pageCount = Math.ceil(products.length / itemsPerPage);

	return (
		<Section {...sectionProps} className="flex justify-center px-4">
			<div
				className="container-center group/shelf flex flex-col gap-4"
				id={id}
				ref={shelfRef}
				data-personalized-shelf={hasHistory ? 'history' : effectiveFallback}
			>
				{displayTitle ? (
					<div className="flex w-full items-center justify-center">
						<h2 className="font-lato text-neutral-0 text-center text-2xl font-extrabold">{displayTitle}</h2>
					</div>
				) : null}

				{carousel ? (
					<>
						<div className="relative">
							<div className="container mx-auto grid grid-cols-[48px_1fr_48px] px-0">
								<Slider className="carousel col-span-full row-start-2 row-end-5 gap-2 lg:gap-x-4">
									{products.map((product, index) => (
										<SliderItem
											key={product.id}
											index={index}
											className="group/slide carousel-item w-full max-w-[90%] md:w-[calc((100%-16px)/3)] lg:w-[calc((100%-48px)/4)] lg:pr-0"
										>
											{renderCard(product, index)}
										</SliderItem>
									))}
								</Slider>

								<div className="absolute top-[215px] left-[10px] z-10 hidden lg:block">
									<PrevButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowLeftCircleBg"
											strokeWidth={3}
										/>
									</PrevButton>
								</div>
								<div className="absolute top-[215px] right-[13px] z-10 hidden lg:block">
									<NextButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowRightCircleBg"
											strokeWidth={3}
										/>
									</NextButton>
								</div>
							</div>
						</div>

						<div className="grid h-fit w-full place-items-center">
							<ul className="z-10 flex flex-wrap justify-center gap-2">
								{Array.from({ length: pageCount }, (_, pageIdx) => (
									<li key={pageIdx} className="flex">
										<Dot
											index={pageIdx}
											className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded transition-colors duration-300 data-active:w-12"
										/>
									</li>
								))}
							</ul>
						</div>

						<SliderJS rootId={id} dotPageStride={itemsPerPage} />
					</>
				) : (
					<ul className="desktop:grid-cols-4 desktop:gap-3 desktop:gap-y-5 grid w-full grid-cols-2 items-stretch gap-2 gap-y-6 md:grid-cols-3">
						{products.map((product, index) => (
							<li key={product.id} className="flex">
								{renderCard(product, index)}
							</li>
						))}
					</ul>
				)}
			</div>
		</Section>
	);
};
