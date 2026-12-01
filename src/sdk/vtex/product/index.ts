import {
	ClientManyProductsQueryQuery,
	StoreAggregateOffer as CoreStoreAggregateOffer,
	StoreBreadcrumbList,
} from '@faststore/core/api';
import { StoreOffer } from '../../extended-types';

export type RootProduct = ClientManyProductsQueryQuery['search']['products']['edges'][number]['node'];

export interface StoreAggregateOffer extends CoreStoreAggregateOffer {
	offers: StoreOffer[];
}

export interface Product extends RootProduct {
	offers: StoreAggregateOffer;
	/** Presente na PDP (`ServerProductQuery`); opcional em listagens. */
	breadcrumbList?: StoreBreadcrumbList;
}

export const getProductPricing = (product: Product) => {
	const { offers: offersObject } = product ?? {};
	const { offers = [] } = offersObject ?? {};

	const defaultOffer =
		offers.find((offer) => offer.seller.identifier === '1') ??
		offers.find((offer) => offer.availability === 'https://schema.org/InStock');

	const isAvailable = offers.some(
		({ availability, quantity }) => availability === 'https://schema.org/InStock' || (quantity ?? 0) > 0,
	);

	const allInstallments = offers.flatMap(({ priceSpecification }) => {
		return priceSpecification;
	});

	const bestInstallment = allInstallments.reduce((acc, installment) => {
		return installment.billingDuration > acc.billingDuration ? installment : acc;
	}, allInstallments[0]);

	const { listPrice = 0, price = 0 } = defaultOffer ?? {};

	const discountPercent =
		!listPrice || !price || listPrice <= price ? 0 : Math.round(((listPrice - price) / listPrice) * 100);

	return {
		bestInstallment,
		installments: allInstallments,
		isAvailable,
		listPrice,
		price,
		defaultOffer,
		discountPercent,
	};
};

/** Threshold to show remaining units on the PDP (exclusive). */
export const LOW_STOCK_THRESHOLD = 10;

/** Valor do catálogo/IS quando a VTEX não expõe estoque real (paridade Deco `inventoryLevel: 10000`). */
export const CATALOG_STOCK_SENTINEL = 10_000;

/** Campos mínimos de oferta usados para estoque (variantes trazem só esses campos no fragment). */
type OfferStockInfo = Pick<StoreOffer, 'availability' | 'quantity'> & {
	seller: Pick<StoreOffer['seller'], 'identifier'>;
};

const getOfferQuantityForSeller = (
	offers: OfferStockInfo[] | undefined | null,
	sellerId: string,
): number | undefined => {
	if (!offers?.length) return undefined;

	const offer =
		offers.find(({ seller }) => seller.identifier === sellerId) ??
		offers.find(({ availability }) => availability === 'https://schema.org/InStock') ??
		offers[0];

	const quantity = offer?.quantity;
	if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity <= 0) {
		return undefined;
	}

	if (quantity >= CATALOG_STOCK_SENTINEL) return undefined;

	return quantity;
};

/** Estoque publicado no catálogo para o SKU (mesma fonte que o Deco na PDP — não simulação checkout). */
export const getSkuCatalogQuantity = (
	product: Product | undefined,
	skuId: string | undefined,
	sellerId = '1',
): number | undefined => {
	if (!product || !skuId) return undefined;

	const variants = product.isVariantOf?.skuVariants?.allVariantProducts ?? [];
	const variant = variants.find(({ productID }) => productID === skuId);
	const fromVariant = getOfferQuantityForSeller(variant?.offers?.offers, sellerId);

	if (fromVariant != null) return fromVariant;

	if (product.sku === skuId || product.id === skuId) {
		return getOfferQuantityForSeller(product.offers?.offers, sellerId);
	}

	return undefined;
};

const clampLowStockThreshold = (threshold?: number) => {
	if (typeof threshold !== 'number' || !Number.isFinite(threshold)) {
		return LOW_STOCK_THRESHOLD;
	}

	return Math.min(LOW_STOCK_THRESHOLD, Math.max(1, Math.floor(threshold)));
};

export const isLowStock = (quantity?: number, threshold = LOW_STOCK_THRESHOLD): quantity is number =>
	typeof quantity === 'number' && quantity > 0 && quantity < clampLowStockThreshold(threshold);

export const getLowStockMessage = (quantity: number) =>
	quantity === 1 ? 'Última unidade disponível' : `Restam ${quantity} unidades`;

export type PropertiesDictionary<T extends string> = Record<T, string>;
export type ProductPropertiesResult<T extends string> = Record<T, string[]>;

const normalizePropertyValues = (values: unknown): string[] => {
	if (Array.isArray(values)) {
		return values.filter((value): value is string => typeof value === 'string' && value.length > 0);
	}

	if (typeof values === 'string' && values.length > 0) {
		return [values];
	}

	return [];
};

const specificationText = (value: unknown): string | undefined => {
	if (typeof value !== 'string') return undefined;

	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : undefined;
};

/**
 * ALT de foto de catálogo: nome comercial, cor quando não está no nome, e o número da foto.
 * Ignora `alternateName`, que na VTEX costuma ser o rótulo interno do arquivo.
 */
export const productImageAlt = (product: Product, photoIndex: number): string => {
	const name = product.isVariantOf?.name?.trim() || product.name?.trim() || 'Produto';
	const color =
		specificationText(
			product.additionalProperty?.find((property) => property.name?.trim().toLowerCase() === 'cor')?.value,
		) ??
		normalizePropertyValues(
			product.customProperties?.find((property) => property.name?.trim().toLowerCase() === 'cor')?.values,
		)[0];
	const description = color && !name.toLowerCase().includes(color.toLowerCase()) ? `${name}, ${color}` : name;

	return `${description} - foto ${Math.max(0, photoIndex) + 1}`;
};

export const getProductProperties = <T extends string>(
	product: Product | undefined,
	dictionary: PropertiesDictionary<T>,
): ProductPropertiesResult<T> => {
	const customProperties = Array.isArray(product?.customProperties) ? product.customProperties : [];

	const result = {} as ProductPropertiesResult<T>;

	for (const key of Object.keys(dictionary) as T[]) {
		result[key] = [];
	}

	for (const [key, originalKey] of Object.entries(dictionary) as [T, string][]) {
		const foundProperty = customProperties.find(({ name }) => {
			return typeof name === 'string' && name.toLowerCase() === originalKey.toLowerCase();
		});

		result[key] = normalizePropertyValues(foundProperty?.values);
	}

	return result;
};

const SIZE_SPEC_NAME = 'Tamanho';

/**
 * `additionalProperty`/`customProperties` só vêm preenchidos se o fragment consultar esses campos
 * em `allVariantProducts`; tipados como opcionais para os fallbacks (slugsMap/name) cobrirem a ausência.
 */
type SkuVariantProduct = NonNullable<
	NonNullable<NonNullable<Product['isVariantOf']>['skuVariants']>['allVariantProducts']
>[number] & {
	additionalProperty?: { name: string; value: string; valueReference: string }[] | null;
	customProperties?: { name: string; values: unknown }[] | null;
};

const getTamanhoFromSlugsMap = (
	productID: string,
	slugsMap: Record<string, string> | undefined,
): string | undefined => {
	if (!slugsMap) return undefined;

	const prefix = `${SIZE_SPEC_NAME}-`;

	for (const [key, slug] of Object.entries(slugsMap)) {
		if (!key.startsWith(prefix)) continue;
		if (slug.endsWith(`-${productID}`) || slug.endsWith(productID)) {
			return key.slice(prefix.length);
		}
	}

	return undefined;
};

const getVariantTamanho = (
	variant: SkuVariantProduct,
	options: {
		slugsMap?: Record<string, string>;
		availableTamanhos: string[];
		variantCount: number;
	},
): string | undefined => {
	const fromSpecification = variant.additionalProperty?.find(
		(property) =>
			property.name === SIZE_SPEC_NAME &&
			property.valueReference === 'SPECIFICATION' &&
			typeof property.value === 'string' &&
			property.value.length > 0,
	)?.value;

	if (fromSpecification) return fromSpecification;

	const customTamanho = variant.customProperties?.find(
		(property) => typeof property.name === 'string' && property.name.toLowerCase() === SIZE_SPEC_NAME.toLowerCase(),
	);

	const customValues = normalizePropertyValues(customTamanho?.values);
	if (customValues.length === 1) return customValues[0];

	const fromSlugsMap = getTamanhoFromSlugsMap(variant.productID, options.slugsMap);
	if (fromSlugsMap) return fromSlugsMap;

	const { name } = variant;
	if (name && name.toLowerCase() !== 'un') return name;

	if (options.variantCount === 1 && options.availableTamanhos.length === 1) {
		return options.availableTamanhos[0];
	}

	return undefined;
};

const isSkuVariantInStock = (variant: SkuVariantProduct) =>
	variant.offers?.offers?.some(
		({ availability, quantity }) => availability === 'https://schema.org/InStock' || (quantity ?? 0) > 0,
	) ?? false;

/** Lista tamanhos para seletor de SKU (paridade com Deco `useProductSpecs` / spec Tamanho). */
export const getProductSizes = (product: Product) => {
	const { isVariantOf } = product;
	const { skuVariants } = isVariantOf ?? {};
	const allSizes = skuVariants?.allVariantProducts ?? [];
	const slugsMap = skuVariants?.slugsMap as Record<string, string> | undefined;
	const availableTamanhos = normalizePropertyValues(
		(skuVariants?.allVariantsByName as { Tamanho?: unknown } | undefined)?.Tamanho,
	);

	const sizes = allSizes.map((variant) => {
		const { name, productID } = variant;
		const size =
			getVariantTamanho(variant, {
				slugsMap,
				availableTamanhos,
				variantCount: allSizes.length,
			}) ?? name;

		const hasOffers = Boolean(variant.offers?.offers?.length);
		const inStock = hasOffers ? isSkuVariantInStock(variant) : availableTamanhos.includes(size);

		return {
			size,
			skuId: productID,
			inStock,
		};
	});

	const withoutPlaceholderUn = sizes.filter(({ size }) => size.toLowerCase() !== 'un');
	return withoutPlaceholderUn.length > 0 ? withoutPlaceholderUn : sizes;
};
