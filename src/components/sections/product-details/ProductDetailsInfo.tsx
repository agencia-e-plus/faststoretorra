import { twMerge } from 'tailwind-merge';
import { sendAnalyticsEvent } from '@faststore/sdk';
import { mapProductToAnalyticsItem } from '../../../sdk/analytics';
import { useGlobalConfig } from '../../../hooks/useGlobalConfig';
import { useProductDetailsContext } from './ProductDetailsContext';
import { useMatching } from '../../../hooks/useMatching';
import { getProductPricing } from '../../../sdk/vtex/product';
import { Icon } from '../../ui/Icon';
import { formatPrice } from '../../../sdk/format';
import { PaymentMethods } from './payment-methods';
import { Matchable } from '../../../sdk/matcher';
import { Props as ImageProps } from '../../ui/Image';
import WishlistButton from '../../common/wishlist/WishlistButton';
import { Similars } from './similars';

export interface PDPPriceBannerProps extends Matchable {
	title: string;
	url: string;
	image: ImageProps;
}

export interface ProductDetailsInfoProps {
	pdpPriceBanners: PDPPriceBannerProps[];

	// similarsVariantions?: boolean;
	// renderOnlyShipping?: boolean;
	// shippingVariant?: 'open' | 'closed';
	// descriptionVariant?: 'default' | 'alt';
}

/**
 * Coluna de informações da PDP (paridade com Deco `ProductInfo.tsx`).
 * Blocos abaixo estão comentados até migrar islands/componentes dependentes.
 */
export const ProductDetailsInfo = ({ pdpPriceBanners }: ProductDetailsInfoProps) => {
	const { product, selectedSkuId } = useProductDetailsContext();
	const { seals, pixDiscount } = useGlobalConfig();
	const [matchedPdpPriceBanner] = useMatching(pdpPriceBanners, product);

	if (!product) return null;

	const { isVariantOf, gtin, additionalProperty } = product;
	const { name, productGroupID } = isVariantOf;
	const { price, listPrice, bestInstallment, installments } = getProductPricing(product);
	const { billingDuration, billingIncrement } = bestInstallment;

	const filteredSeals = useMatching(seals, product).filter(({ showInPDP }) => showInPDP);

	const { value: appsFlyerLink } =
		additionalProperty.find((property) => property.name.toLowerCase() === 'link appsflyer') ?? {};

	const isKitLook = false; // verify 'isAccessoryOrSparePartFor'

	return (
		<div className="flex max-w-[392px] flex-col lg:w-[392px]">
			{/* <PDPTimer /> */}
			<div className="flex items-center">
				{/* Seals & Name */}
				{filteredSeals.length > 0 ? (
					<ul className="flex items-center gap-x-1.5">
						{filteredSeals.map(({ label, image, bgColor, color, size }) => {
							const s = size?.split('x');
							return (
								<li
									className={twMerge(
										'grid max-w-[200px] place-content-center px-2 text-xs leading-none font-bold',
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
				) : (
					<h1 className="mb-1" id="product-name">
						<span className="text-neutral-0 text-2xl font-bold">{name}</span>
					</h1>
				)}

				{/* WishlistButton */}
				<div className="ml-auto">
					<WishlistButton
						product={product}
						onProductAdded={() => {
							sendAnalyticsEvent({
								name: 'add_to_wishlist',
								params: {
									items: [mapProductToAnalyticsItem({ product })],
									value: price,
									// @ts-ignore
									view: {
										id: 'product_details',
										name: 'Página de Produto',
										pageType: 'PDP',
									},
								},
							});
						}}
					/>
				</div>
			</div>

			{/* Code and name */}
			<div className="mt-4 mb-3 sm:mt-0">
				{filteredSeals.length > 0 && (
					<h1 className="mb-1" id="product-name">
						<span className="text-neutral-0 text-2xl font-bold">{name}</span>
					</h1>
				)}

				{/* GTIN & YV stars */}
				<div className="flex flex-col">
					<div className="text-neutral-2 text-sm">
						<strong>Código:</strong> {gtin}
					</div>

					<div
						id="yv-review-quickreview"
						// @ts-ignore
						value={productGroupID}
						style={{ height: '23px', cursor: 'pointer' }}
					/>
				</div>
			</div>

			{/* Pricing */}
			{price > 0 && (
				<div>
					{/* De/Por */}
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

					{/* Payment Methods */}
					<div className="flex items-center gap-1">
						{/* Installments */}
						<div className="flex items-center gap-1">
							<Icon id="ProductCard" width={20} height={15} />
							<div className="text-neutral-1 text-sm">
								<p>
									Parcele em até <strong>{billingDuration}x</strong> de{' '}
									<strong>{formatPrice(billingIncrement)}</strong>
								</p>
							</div>
						</div>

						<PaymentMethods product={product} />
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
			{/* {isKitLook && (
				<KitLookDetails
					parts={isAccessoryOrSparePartFor}
					name={isVariantOf?.name ?? name ?? ''}
					gtin={gtin}
					layoutVariant="details"
				/>
			)} */}

			{/* Other colors */}
			{!isKitLook && <Similars product={product} />}

			{/* OutOfStock */}
			{/* {!isAvailable && (
						<div className="mt-4">
							<OutOfStock productID={productID} texts={texts.outOfStockTexts} />
						</div>
					)} */}

			{/* Sku Selector */}
			{/* <div className="mt-4 mb-4 sm:mb-6">
						<ProductDetailsVariantSelector product={product} skusText={texts.skusText} />
					</div> */}

			{/* Container do Widget Reverbs */}
			{/* <button
						data-reverbs-trigger
						data-reverbs-auto-show
						style="display:none"
						className="bt-proveiai bg-primary-700 hover:bg-primary-500 mb-3 rounded-md px-4 py-2 text-base font-bold text-white transition delay-150 duration-300 ease-in-out hover:-translate-y-1"
					>
						<span style="margin-right:8px;display:inline-flex;vertical-align:middle">
							<svg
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
					</button> */}

			{/* Add to Cart */}
			{/* {isAvailable && (
						<ProductDetailsAddToCart
							variant="addToCart"
							//selectedSkuId={selectedSkuId}
							isAvailable={isAvailableVariant}
							texts={texts}
							itemsToAdd={[
								{
									brand: product.brand,
									category: product.category ?? '',
									breadcrumbListItems: breadcrumbList.itemListElement.slice(0, -1),
									productGroupID: product.isVariantOf?.productGroupID,
									productGroupName: product.isVariantOf?.name,
									listPrice: listPrice ?? price ?? 0,
									productID: productID,
									url: product.url ?? '',
									skuId: productID,
									sellerId: seller,
									price: price ?? 0,
									discount: price && listPrice ? listPrice - price : 0,
									name: selectedVariantName ?? '',
									productGroupId: product.isVariantOf?.productGroupID ?? '',
								},
							]}
						/>
					)} */}

			{/* <div id="doris-trigger-wrapper" data-skus={skus.join(',')}></div> */}

			{/* {isAvailable && (
						<ShippingSimulation
							items={[
								{
									id: Number(sku),
									quantity: 1,
									seller: seller,
								},
							]}
							texts={texts.shippingTexts}
							renderOnlyShipping={renderOnlyShipping}
							variant={shippingVariant}
						/>
					)} */}

			{/* Description */}
			{/* <div className="mt-5">
						{description && <Description text={description} variant={descriptionVariant} />}
					</div> */}

			{/* TODO: ProductDetailsVariantSelector + `skusText` + signal `productSelectedSkuID` */}
			{/* TODO: ProductDetailsAddToCart island */}
			{/* TODO: OutOfStock (`texts.outOfStockTexts`) quando indisponível */}
			{/* TODO: ShippingSimulation (`texts.shippingTexts`, `shippingVariant`, `renderOnlyShipping`) */}
			{/* TODO: Description (`descriptionVariant`: accordion vs truncado) */}
			{/* TODO: KitLookDetails quando `additionalProperty` propertyID 2268 */}
			{/* TODO: SendEventOnLoad / analytics (`mapProductToAnalyticsItem`, view_item) */}
			{/* <SendEventOnLoad
                event={{
                    name: 'view_item',
                    params: {
                        currency: offers?.priceCurrency ?? 'BRL',
                        value: price,
                        items: [
                            mapProductToAnalyticsItem({
                                product: hasVariant[0],
                                breadcrumbList: {
                                    ...breadcrumbList,
                                    itemListElement: breadcrumbList.itemListElement.slice(0, -1),
                                },
                                index: 0,
                                price,
                                listPrice,
                            }),
                        ],
                    },
                }}
            /> */}

			{/* TODO: ProductDetailsTemplate VTEX data layer (comentado na Deco) */}
		</div>
	);
};
