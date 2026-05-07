import type { StoreProductRoot } from '@faststore/api';

export const productResolver = {
	StoreProduct: {
		availableInstallments: ({ sellers }: StoreProductRoot) => {
			const seller = sellers.find((seller) => seller.commertialOffer.AvailableQuantity > 0) ?? sellers[0];
			const { commertialOffer } = seller ?? {};
			const { Installments: installments = [] } = commertialOffer ?? {};

			return installments.map((installment) => ({
				installmentPaymentSystemName: installment.PaymentSystemName,
				installmentValue: installment.Value,
				installmentInterest: installment.InterestRate,
				installmentNumber: installment.NumberOfInstallments,
			}));
		},
	},
};
