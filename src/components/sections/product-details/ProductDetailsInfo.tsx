import { useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
import { usePDP } from '@faststore/core';
import { getCategoriesFromBreadcrumb, sendAddToWishlistEvent } from '../../../sdk/analytics';
import { useViewItem } from '../../../sdk/analytics/useViewItem';
import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { usePDPContext, type PDPContext } from '../../../hooks/usePDPContext';
import { useMatching } from '../../../hooks/useMatching';
import { getProductPricing } from '../../../sdk/vtex/product';
import { Icon } from '../../ui/Icon';
import { formatPrice } from '../../../sdk/format';
import { PaymentMethods } from './payment-methods';
import { Matchable } from '../../../sdk/matcher';
import { Props as ImageProps } from '../../ui/Image';
import type { ProductCardSeal } from '../../common/product-card/seal';
import WishlistButton from '../../common/wishlist/WishlistButton';
import { Similars } from './similars';
import { OutOfStock } from './out-of-stock';
import { VariantSelector } from './variant-selector';
import { PDPAddToCartButton } from './add-to-cart';
import { Description } from './description';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import { ShippingSimulator } from './shipping-simulator';
import type { ShippingTexts } from './shipping-simulator/types';
import type { FreeShippingNoticeConfig } from './shipping-simulator/free-shipping';
import { KitLook, isKitLookProduct } from './kit-look';
import { DetailsTabsV2 } from './v2/DetailsTabsV2';
import { PaymentMethodsV2 } from './v2/PaymentMethodsV2';

export interface PDPPriceBannerProps extends Matchable {
	title: string;
	url: string;
	image: ImageProps;
}

export interface ProductDetailsInfoProps {
	pdpPriceBanners: PDPPriceBannerProps[];
	shippingTexts?: ShippingTexts;
	shippingVariant?: 'open' | 'closed';
	renderOnlyShipping?: boolean;
	/** Aviso de frete grátis no simulador (só Versão 2). */
	freeShippingNotice?: FreeShippingNoticeConfig;
	/** Layout novo (Versão 2) da PDP. */
	isV2?: boolean;
	showLowStockQuantity?: boolean;
	lowStockThreshold?: number;
	/** Versão exibida (teste A/B) — vai no `view_item` como `pdp_layout`. */
	layoutVersion?: 'v1' | 'v2';
	/** `false` até o sorteio do teste A/B rodar no client; segura o `view_item`. */
	layoutReady?: boolean;
}

const Seals = ({ seals, rounded = false }: { seals: ProductCardSeal[]; rounded?: boolean }) => (
	<ul className="flex items-center gap-x-1.5">
		{seals.map(({ label, image, bgColor, color, size }) => {
			const s = size?.split('x');
			return (
				<li
					className={twMerge(
						'grid max-w-[200px] place-content-center px-2 text-xs leading-none font-bold',
						rounded && 'overflow-hidden rounded-full',
						!image && 'max-w-fit px-2.5 py-1.5',
					)}
					style={{
						backgroundColor: bgColor ?? '#ffffff',
						color: color ?? '#171843',
						backgroundRepeat: 'no-repeat',
						backgroundSize: '100% 100%',
						width: image && s?.[0] && `${s[0]}px`,
						height: image && s?.[1] && `${s[1]}px`,
					}}
				>
					<span>{image ? <img src={image} alt="" /> : label}</span>
				</li>
			);
		})}
	</ul>
);

/**
 * Coluna de informações da PDP (paridade com Deco `ProductInfo.tsx`).
 * Blocos abaixo estão comentados até migrar islands/componentes dependentes.
 */
export const ProductDetailsInfo = ({
	pdpPriceBanners,
	shippingTexts,
	shippingVariant,
	renderOnlyShipping,
	freeShippingNotice,
	isV2 = false,
	showLowStockQuantity,
	lowStockThreshold,
	layoutVersion,
	layoutReady = true,
}: ProductDetailsInfoProps) => {
	const { product, isUnavailable, selectedSkuId } = usePDPContext();
	const { data: pdpData } = usePDP() as PDPContext;
	const breadcrumbList = useBreadcrumb();
	const { seals, pixDiscount } = useGlobalConfig();
	const [matchedPdpPriceBanner] = useMatching(pdpPriceBanners, product);
	const filteredSeals = useMatching(seals, product).filter(({ showInPDP }) => showInPDP);

	useViewItem(product, breadcrumbList, pdpData?.product?.sku, Boolean(pdpData?.product), layoutReady, layoutVersion);

	const productGroupID = product?.isVariantOf?.productGroupID;

	// Konfidency lê `.konfidency-reviews-summary[data-sku]` para hidratar estrelas + details.
	// Re-dispara no client nav PDP→PDP (o loader só injeta uma vez via CodePlayer).
	useEffect(() => {
		if (!productGroupID) return;
		window.konfidencyLoader?.load?.();
	}, [productGroupID]);

	if (!product) return null;

	const { isVariantOf, gtin, additionalProperty } = product;
	const { name } = isVariantOf;
	const { price, listPrice, bestInstallment } = getProductPricing(product);

	const { value: appsFlyerLink } =
		additionalProperty.find((property) => property.name.toLowerCase() === 'link appsflyer') ?? {};

	const isKitLook = isKitLookProduct(product);

	const wishlistButton = (
		<WishlistButton
			productID={product.sku}
			productGroupID={product.isVariantOf.productGroupID}
			onProductAdded={() =>
				sendAddToWishlistEvent({
					product,
					selectedSkuId: selectedSkuId ?? undefined,
					categories: getCategoriesFromBreadcrumb({ breadcrumbList, cutLastLevel: true }),
				})
			}
		/>
	);

	return (
		<div className={twMerge('flex max-w-[392px] flex-col lg:w-[392px]', isV2 && 'max-w-none lg:w-full')}>
			{/* <PDPTimer /> */}
			{isV2 ? (
				// Selos e nome ocupam ~90% da largura, com o favorito ao lado; sem selos o nome sobe.
				<div className="flex items-start gap-x-3">
					<div className="flex w-[90%] flex-col gap-y-2">
						{filteredSeals.length > 0 && <Seals seals={filteredSeals} rounded />}
						<h1 id="product-name">
							<span className="text-neutral-0 text-lg leading-tight font-bold">{name}</span>
						</h1>
					</div>
					<div className="ml-auto shrink-0">{wishlistButton}</div>
				</div>
			) : (
				<div className="flex items-center">
					{/* Seals & Name */}
					{filteredSeals.length > 0 ? (
						<Seals seals={filteredSeals} />
					) : (
						<h1 className="mb-1" id="product-name">
							<span className="text-neutral-0 text-2xl font-bold">{name}</span>
						</h1>
					)}

					{/* WishlistButton */}
					<div className="ml-auto">{wishlistButton}</div>
				</div>
			)}

			{/* Code and name */}
			<div className={twMerge('mt-4 mb-3 sm:mt-0', isV2 && 'mt-1 sm:mt-1')}>
				{!isV2 && filteredSeals.length > 0 && (
					<h1 className="mb-1" id="product-name">
						<span className="text-neutral-0 text-2xl font-bold">{name}</span>
					</h1>
				)}

				{/* GTIN & Konfidency rating summary */}
				<div className="flex flex-col">
					<div className="text-neutral-2 text-sm">
						<strong>Código:</strong> {gtin}
					</div>

					{productGroupID ? <div className="konfidency-reviews-summary" data-sku={productGroupID} /> : null}
				</div>
			</div>

			{/* Pricing */}
			{!isUnavailable && price > 0 && (
				<div>
					{/* De/Por */}
					{isV2 ? (
						<div className="mb-2 flex items-baseline gap-x-2">
							<p className="text-primary-700 text-2xl font-extrabold">{formatPrice(price)}</p>
							{listPrice > price && (
								<p className="text-neutral-2 text-xs line-through">{formatPrice(listPrice)}</p>
							)}
						</div>
					) : (
						<div className="mb-2 flex flex-col gap-y-2">
							{/* De */}
							{listPrice > price && (
								<p className="text-neutral-2 text-sm line-through">De: {formatPrice(listPrice)}</p>
							)}

							{/* Por */}
							<p className="text-primary-700 text-2xl font-extrabold">
								{listPrice > price ? 'Por: ' : ''}
								{formatPrice(price)}
							</p>
						</div>
					)}

					{/* Payment Methods */}
					<div className={twMerge('flex items-center gap-1', isV2 && 'justify-between')}>
						{/* Installments */}
						{bestInstallment && (
							<div className="flex items-center gap-1">
								<Icon id="ProductCard" width={20} height={15} className="shrink-0" />
								<div className="text-neutral-1 text-sm">
									<p>
										Parcele em até <strong>{bestInstallment.billingDuration}x</strong> de{' '}
										<strong>{formatPrice(bestInstallment.billingIncrement)}</strong>
									</p>
								</div>
							</div>
						)}

						{isV2 ? <PaymentMethodsV2 product={product} /> : <PaymentMethods product={product} />}
					</div>

					{/* PDP price banner */}
					{matchedPdpPriceBanner && (
						<div className="mt-3 mb-1.5 flex items-center gap-x-1">
							<a
								href={appsFlyerLink ? appsFlyerLink : matchedPdpPriceBanner.url}
								target="_blank"
								rel="noopener noreferrer" // For security
								className=""
							>
								<img
									src={matchedPdpPriceBanner.image.src as string}
									alt={matchedPdpPriceBanner.title}
									width={210}
									height={50}
									className=""
								/>
							</a>
						</div>
					)}

					{/* Pix discount */}
					{Boolean(pixDiscount) && (
						<div className="text-neutral-1 text-sm">
							<span>ou</span> <strong>{pixDiscount}%</strong> <strong>de desconto no Pix</strong>
						</div>
					)}
				</div>
			)}

			{/* KitLookDetails */}
			{isKitLook && <KitLook />}

			{/* Other colors */}
			{!isKitLook && <Similars product={product} rounded={isV2} />}

			{/* Sku Selector */}
			<div className="mt-4 mb-4 sm:mb-6">
				<VariantSelector
					product={product}
					rounded={isV2}
					autoSelectSingleSize={isV2}
					showLowStockQuantity={showLowStockQuantity}
					lowStockThreshold={lowStockThreshold}
				/>
			</div>

			{/* Container do Torra Stories */}
			<div data-torra-stories-pdp></div>

			{/* Container do Widget Reverbs */}
			<button
				data-reverbs-trigger
				data-reverbs-auto-show
				style={{ display: 'none' }}
				className="bt-proveiai bg-primary-700 hover:bg-primary-500 mb-3 rounded-md px-4 py-2 text-base font-bold text-white transition delay-150 duration-300 ease-in-out hover:-translate-y-1"
			>
				<span style={{ marginRight: '8px', display: 'inline-flex', verticalAlign: 'middle' }}>
					<svg
						aria-hidden="true"
						focusable="false"
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
						<path d="M20 3v4"></path>
						<path d="M22 5h-4"></path>
						<path d="M4 17v2"></path>
						<path d="M5 18H3"></path>
					</svg>
				</span>
				PROVE COM I.A.
			</button>

			{/* Sizebay */}
			<div id="sizebay-container"></div>

			{/* Add to Cart */}
			{!isUnavailable && (
				<PDPAddToCartButton className={isV2 ? 'rounded-full lg:max-w-none' : undefined} sizePopover={isV2} />
			)}

			{/* OutOfStock */}
			{isUnavailable && (
				<div className="mt-4">
					<OutOfStock />
				</div>
			)}

			{!isUnavailable && (
				<ShippingSimulator
					rounded={isV2}
					texts={shippingTexts}
					variant={shippingVariant}
					renderOnlyShipping={renderOnlyShipping}
					freeShippingNotice={isV2 ? (freeShippingNotice ?? {}) : undefined}
				/>
			)}

			{/* Description */}
			{isV2 ? <DetailsTabsV2 product={product} /> : <Description text={product.description} />}
		</div>
	);
};
