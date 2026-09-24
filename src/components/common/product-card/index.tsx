import type { ImageProps } from 'next/image';
import { useMemo } from 'react';
import { twMerge } from 'tailwind-merge';

import { useDevice } from '../../../hooks/useDevice';
import { useMatching } from '../../../hooks/useMatching';
import { type Product, getProductPricing } from '../../../sdk/vtex/product';
import type { AlgoliaHitInsight } from '../../../sdk/algolia';
import { productLink } from '../../../sdk/productLink';
import { ProductCardBody } from './ProductCardBody';
import { ProductCardMedia } from './ProductCardMedia';
import { ProductCardTimerBar } from './timer';
import { SimilarsDrawerTrigger } from './similars-drawer';
import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { sendSelectItemEvent } from '../../../sdk/analytics';
import Link from 'next/link';

import type { ProductCardSelectItemList } from './selectItemList';

export type { ProductCardSelectItemList } from './selectItemList';

/**
 * A moldura precisa ser exatamente 4:5, o formato do catálogo (1080x1350). Uma proporção
 * aproximada faz a VTEX devolver a imagem com alguns décimos de pixel de diferença, e essa
 * sobra aparece como um fio do fundo do card ao lado da imagem.
 */
const DEFAULT_IMAGE_WIDTH = 320;
const DEFAULT_IMAGE_HEIGHT = 400;

/**
 * Props do card de produto (prateleiras + PLP via override do ProductGallery).
 * Campos opcionais espelham o contrato do ProductCard do @faststore/core para o grid de busca.
 */
export interface ProductCardProps {
	product: Product;
	/** Pré-carrega a imagem principal (ex.: primeiro item do grid). */
	preload?: boolean;
	index?: number;
	bordered?: boolean;
	/** Quando false, oculta o selo "% OFF" (preço riscado permanece). */
	showDiscountBadge?: boolean;
	aspectRatio?: number;
	imgProps?: Partial<ImageProps>;
	enableCompareCheckbox?: boolean;
	compareLabel?: string;
	taxesConfiguration?: { usePriceWithTaxes?: boolean; taxesLabel?: string };
	sponsoredLabel?: string;
	onButtonClick?: () => void;
	buttonLabel?: string;
	ratingValue?: number;
	variant?: 'wide' | 'default';
	renderSimilars?: boolean; // Not included in schema
	modalSimilarsRenderHorizontally?: boolean;
	renderModalBuy?: boolean;
	onWishlistAdd?: () => void;
	/** Lista de origem para `select_item` no clique do card. */
	selectItemList?: ProductCardSelectItemList;
	/** Insights Algolia (Sourei/GTM data-insights-*). */
	algoliaHit?: AlgoliaHitInsight;
	/** Atributos extras do grid (ex.: data-af-*). */
	[key: string]: unknown;
}

export const ProductCard = (props: ProductCardProps) => {
	const {
		product,
		preload,
		imgProps,
		showDiscountBadge = true,
		bordered,
		index,
		aspectRatio: _aspectRatio,
		enableCompareCheckbox: _enableCompareCheckbox,
		compareLabel: _compareLabel,
		taxesConfiguration: _taxesConfiguration,
		sponsoredLabel: _sponsoredLabel,
		onButtonClick: _onButtonClick,
		buttonLabel: _buttonLabel,
		ratingValue: _ratingValue,
		variant: _variant,
		className: passthroughClassName,
		renderSimilars = false,
		modalSimilarsRenderHorizontally = false,
		renderModalBuy = false,
		onWishlistAdd,
		selectItemList,
		algoliaHit,
		...rootHtmlProps
	} = props;

	const { isMobile, isLoading: isDeviceLoading } = useDevice();
	const isMobileViewport = !isDeviceLoading && isMobile;

	const { seals, timers } = useGlobalConfig();

	const matchedSeals = useMatching(seals, product);
	const matchedTimers = useMatching(timers, product);

	const resolvedSeals = useMemo(
		() =>
			matchedSeals
				.filter((s) => s.showInShelf !== false)
				.map((s) => ({
					...s,
					bgColor: s.bgTransparent ? 'transparent' : s.bgColor,
				})),
		[matchedSeals],
	);
	const topLeftSeals = resolvedSeals.filter((s) => s.position === 'top-left');
	const bottomLeftSeals = resolvedSeals.filter((s) => !s.position || s.position === 'bottom-left');
	const bottomRightSeals = resolvedSeals.filter((s) => s.position === 'bottom-right');
	const resolvedTimers = useMemo(() => matchedTimers.filter((t) => t.showInShelf !== false), [matchedTimers]);

	const {
		bestInstallment,
		isAvailable: available,
		listPrice,
		price,
		discountPercent: discountPct,
	} = getProductPricing(product);
	const hasDiscount = !!price && !!listPrice && listPrice > price;

	const images = product.image ?? [];
	const front = images[0];
	const back = images[1];
	const displayName = product.isVariantOf.name ?? product.name;
	const href = productLink(product);

	const activeTimer = resolvedTimers[0];

	const {
		width: imgW,
		height: imgH,
		loading: imgLoading,
		fetchPriority: imgFetchPriority,
		...restImgProps
	} = imgProps ?? {};
	const imageWidth = typeof imgW === 'number' ? imgW : DEFAULT_IMAGE_WIDTH;
	const imageHeight = typeof imgH === 'number' ? imgH : DEFAULT_IMAGE_HEIGHT;
	const imageLoading = imgLoading ?? (preload ? 'eager' : 'lazy');
	const imageFetchPriority = imgFetchPriority ?? (preload ? 'high' : 'auto');

	const showOffBadge = showDiscountBadge !== false && hasDiscount;

	if (!front?.url) return null;

	const installment =
		bestInstallment && bestInstallment.billingDuration > 1 && bestInstallment.billingIncrement != null
			? {
					billingDuration: bestInstallment.billingDuration,
					billingIncrement: bestInstallment.billingIncrement,
				}
			: null;

	const handleSelectItem = () => {
		if (!selectItemList) return;

		sendSelectItemEvent({
			product,
			index: index ?? 0,
			item_list_id: selectItemList.id,
			item_list_name: selectItemList.name,
			categories: selectItemList.categories ?? [],
		});
	};

	const rootClassName = [
		'group/slide h-full w-full rounded-b-[6px] p-0 opacity-100 transition-opacity max-lg:group-data-not-visible/slide:opacity-50',
		bordered ? 'border-neutral-3 border' : '',
		typeof passthroughClassName === 'string' ? passthroughClassName : '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<div {...rootHtmlProps} className={rootClassName} id={`product-card-${product.id}`}>
			<Link
				href={href}
				onClick={handleSelectItem}
				className={twMerge(
					'flex h-full flex-col overflow-hidden group-data-[cols-layout=cols-1]/gallery:flex-row',
					modalSimilarsRenderHorizontally && 'flex-row!',
				)}
				{...(algoliaHit
					? {
							'data-insights-object-id': algoliaHit.objectId,
							'data-insights-position': String(algoliaHit.position),
							'data-insights-query-id': algoliaHit.queryId,
						}
					: {})}
			>
				<ProductCardMedia
					product={product}
					isAvailable={available}
					displayName={displayName}
					front={front}
					back={back}
					imageWidth={imageWidth}
					imageHeight={imageHeight}
					imageLoading={imageLoading}
					imageFetchPriority={imageFetchPriority}
					restImgProps={restImgProps}
					topLeftSeals={topLeftSeals}
					bottomLeftSeals={bottomLeftSeals}
					bottomRightSeals={bottomRightSeals}
					showOffBadge={showOffBadge}
					discountPct={discountPct}
					onWishlistAdd={onWishlistAdd}
					renderModalBuy={renderModalBuy}
					isMobile={isMobileViewport}
					modalSimilarsRenderHorizontally={modalSimilarsRenderHorizontally}
					selectItemList={selectItemList}
					index={index}
				/>
				{!modalSimilarsRenderHorizontally ? (
					<div className="h-[30px] w-full group-data-[cols-layout=cols-1]/gallery:hidden lg:h-[34px]">
						<SimilarsDrawerTrigger product={product} renderSimilars={renderSimilars} />
					</div>
				) : null}

				<ProductCardBody
					product={product}
					displayName={displayName}
					available={available}
					hasDiscount={hasDiscount}
					listPrice={listPrice}
					price={price}
					installment={installment}
					renderModalBuy={renderModalBuy}
					isMobile={isMobileViewport}
					onWishlistAdd={onWishlistAdd}
					modalSimilarsRenderHorizontally={modalSimilarsRenderHorizontally}
					selectItemList={selectItemList}
					index={index}
				/>
				{activeTimer && !modalSimilarsRenderHorizontally ? (
					<ProductCardTimerBar timer={activeTimer} />
				) : (
					<div className="mt-auto" />
				)}
			</Link>
		</div>
	);
};
