import {
	ClientManyProductsQueryQuery,
	StoreAggregateOffer as CoreStoreAggregateOffer,
} from '@faststore/core/@generated/graphql';
import { StoreOffer } from '../../extended-types';

export type RootProduct = ClientManyProductsQueryQuery['search']['products']['edges'][number]['node'];

export interface StoreAggregateOffer extends CoreStoreAggregateOffer {
	offers: StoreOffer[];
}

export interface Product extends RootProduct {
	offers: StoreAggregateOffer;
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
		isAvailable,
		listPrice,
		price,
		discountPercent,
	};
};
