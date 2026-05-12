import { ClientManyProductsQueryQuery } from '@faststore/core/@generated/graphql';

export type Product = ClientManyProductsQueryQuery['search']['products']['edges'][number]['node'];

export const getProductPricing = (product: Product) => {
	const { offers: offersObject } = product ?? {};
	const { offers = [] } = offersObject ?? {};

	const allInstallments = offers.flatMap(({ priceSpecification }) => {
		return priceSpecification;
	});

	const bestInstallment = allInstallments.reduce((acc, installment) => {
		return installment.billingDuration > acc.billingDuration ? installment : acc;
	}, allInstallments[0]);

	return {
		bestInstallment,
	};
};
