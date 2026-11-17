import type { StoreOfferRoot, StoreProductRoot } from '@faststore/api';

import { resolveAdditionalProperty, type AdditionalPropertyRoot } from './additionalProperty';
import { fetchReviewsSummary } from '../../../../sdk/konfidency/reviews';
import { resolveOrFallback } from '../resolveOrFallback';

export const productResolver = {
	StoreProduct: {
		customProperties: ({ isVariantOf }: StoreProductRoot) => {
			const { properties } = isVariantOf;
			return properties;
		},
		description: ({ isVariantOf }: StoreProductRoot) => {
			const { description } = isVariantOf;
			return description;
		},
		/**
		 * Extends native FastStore `additionalProperty` with cluster + category
		 * entries so seal/timer matchers (`name === 'cluster' | 'category'`) work.
		 */
		additionalProperty: (root: StoreProductRoot) =>
			resolveAdditionalProperty(root as StoreProductRoot & AdditionalPropertyRoot),
		/** Konfidency rating + top reviews for the PDP schema.org JSON-LD. */
		reviewsSummary: ({ isVariantOf }: StoreProductRoot) =>
			resolveOrFallback('reviewsSummary', null, () => fetchReviewsSummary(isVariantOf.productId)),
	},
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
