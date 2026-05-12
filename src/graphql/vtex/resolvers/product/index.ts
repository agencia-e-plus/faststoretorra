import type { StoreProductRoot, StoreOfferRoot } from '@faststore/api';

export const productResolver = {
	StoreOffer: {
		priceSpecification: ({ product }: StoreOfferRoot) => {
			const { sellers } = product;
			const seller = sellers.find((seller) => seller.commertialOffer.AvailableQuantity > 0) ?? sellers[0];
			const { commertialOffer } = seller ?? {};
			const { Installments: installments = [] } = commertialOffer ?? {};

			return installments.map((installment) => ({
				priceComponentType: installment.PaymentSystemName ?? '',
				priceType: 'https://schema.org/ListPrice',
				billingDuration: installment.NumberOfInstallments ?? 0,
				billingIncrement: installment.Value ?? 0,
			}));
		},
	},
};
