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

	const isAvailable = offers.some(
		({ availability, quantity }) => availability === 'https://schema.org/InStock' || (quantity ?? 0) > 0,
	);

	const allInstallments = offers.flatMap(({ priceSpecification }) => {
		return priceSpecification;
	});

	const bestInstallment = allInstallments.reduce((acc, installment) => {
		return installment.billingDuration > acc.billingDuration ? installment : acc;
	}, allInstallments[0]);

	const { offers: offersList = [] } = product.offers;
	let listPrice = 0;
	let price = 0;
	if (offersList.length > 0) {
		const found = offersList.find((offer) => offer.availability === 'https://schema.org/InStock') ?? offersList[0];
		listPrice = found.listPrice;
		price = found.price;
	}

	const discountPercent =
		!listPrice || !price || listPrice <= price ? 0 : Math.round(((listPrice - price) / listPrice) * 100);

	return {
		bestInstallment,
		installments: allInstallments,
		isAvailable,
		listPrice,
		price,
		discountPercent,
	};
};

export type PropertiesDictionary<T extends string> = Record<T, string>;
export type ReturnType<T extends string> = Record<T, string[]>;

export const getProductProperties = <T extends string>(product: Product, dictionary: PropertiesDictionary<T>) => {
	const { customProperties = [] } = product;

	const result = Object.entries(dictionary).reduce(
		(acc, [key, originalKey]) => {
			const foundProperty = customProperties.find(({ name }) => {
				return name.toLowerCase() === (originalKey as string).toLowerCase();
			});

			if (!foundProperty) return acc;

			return {
				...acc,
				[key]: foundProperty.values,
			};
		},
		{} as Record<T, string[]>,
	);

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
