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

export const isLowStock = (quantity?: number): quantity is number =>
	typeof quantity === 'number' && quantity > 0 && quantity < LOW_STOCK_THRESHOLD;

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

export const getProductSizes = (product: Product) => {
	const { isVariantOf } = product;
	const { skuVariants } = isVariantOf ?? {};
	const allSizes = skuVariants?.allVariantProducts ?? [];
	const availableSizes = (skuVariants?.allVariantsByName ?? []) as { Tamanho?: string[] };

	return allSizes.map(({ name, productID }) => {
		const { Tamanho: sizes = [] } = availableSizes;

		return {
			size: name,
			skuId: productID,
			inStock: sizes.includes(name),
		};
	});
};
