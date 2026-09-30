import { buildItem, stripSkuSuffix } from '../analytics/item';
import {
	sendAddPaymentInfoEvent,
	sendAddShippingInfoEvent,
	sendBeginCheckoutEvent,
	type CheckoutAnalyticsPayload,
} from '../analytics/events';
import type { TrinioOrderForm, TrinioTrackingArgs } from './types';

const PAYMENT_TYPE_LABEL = {
	pix: 'Pix',
	creditCard: 'Cartão de Crédito',
	debitCard: 'Cartão de Débito',
	cartaoTorra: 'Cartão Torra',
} as const;

const normalize = (value?: string) =>
	value
		?.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim() ?? '';

const getPaymentType = (orderForm?: Readonly<TrinioOrderForm>) => {
	const paymentSystemId = orderForm?.paymentData?.payments?.[0]?.paymentSystem;
	if (!paymentSystemId) return undefined;

	const paymentSystem = orderForm.paymentData?.paymentSystems?.find(
		({ id }) => String(id) === String(paymentSystemId),
	);
	if (!paymentSystem) return undefined;

	const group = normalize(paymentSystem.groupName);
	const name = normalize(paymentSystem.name);

	if (name.includes('torra')) return PAYMENT_TYPE_LABEL.cartaoTorra;
	if (group === 'instantpayment' || group === 'promissory' || name.includes('pix')) {
		return PAYMENT_TYPE_LABEL.pix;
	}
	if (group === 'debitcard' || name.includes('debito')) return PAYMENT_TYPE_LABEL.debitCard;
	if (
		group === 'creditcard' ||
		name.includes('credito') ||
		['visa', 'master', 'elo', 'amex', 'hipercard', 'diners'].some((brand) => name.includes(brand))
	) {
		return PAYMENT_TYPE_LABEL.creditCard;
	}

	return paymentSystem.name?.trim() || undefined;
};

const categoriesFromItem = (idsValue?: string, categories?: Record<string, string>) =>
	(idsValue ?? '')
		.split('/')
		.filter(Boolean)
		.map((id) => categories?.[id])
		.filter((name): name is string => Boolean(name?.trim()));

const getAnalyticsPayload = (
	orderForm?: Readonly<TrinioOrderForm>,
	extras?: Pick<CheckoutAnalyticsPayload, 'shipping_tier' | 'payment_type'>,
): CheckoutAnalyticsPayload | null => {
	if (!orderForm?.items?.length) return null;

	const items = orderForm.items
		.filter((item) => item.id != null && (item.quantity ?? 0) > 0)
		.map((item) => {
			const sku = String(item.id);
			const itemName = stripSkuSuffix(item.name, item.skuName) ?? item.name ?? sku;

			return buildItem({
				productGroupID: item.productId ?? sku,
				sku,
				name: itemName,
				variant: item.skuName,
				brand: item.additionalInfo?.brandName,
				price: (item.sellingPrice ?? item.price ?? 0) / 100,
				listPrice: (item.listPrice ?? item.price ?? 0) / 100,
				quantity: item.quantity,
				categories: categoriesFromItem(item.productCategoryIds, item.productCategories),
			});
		});

	if (!items.length) return null;

	return {
		currency: 'BRL',
		value: Number(((orderForm.value ?? 0) / 100).toFixed(2)),
		coupon: orderForm.marketingData?.coupon ?? undefined,
		items,
		...extras,
	};
};

export const trackBeginCheckout = async ({ orderForm }: TrinioTrackingArgs) => {
	const payload = getAnalyticsPayload(orderForm);
	if (payload) sendBeginCheckoutEvent(payload);
};

export const trackAddShippingInfo = async ({ orderForm }: TrinioTrackingArgs) => {
	const shippingTier = orderForm?.shippingData?.logisticsInfo?.find(({ selectedSla }) => selectedSla)?.selectedSla;
	if (!shippingTier) return;

	const payload = getAnalyticsPayload(orderForm, { shipping_tier: shippingTier });
	if (payload) sendAddShippingInfoEvent(payload);
};

export const trackAddPaymentInfo = async ({ orderForm }: TrinioTrackingArgs) => {
	const paymentType = getPaymentType(orderForm);
	const payload = getAnalyticsPayload(orderForm, paymentType ? { payment_type: paymentType } : undefined);
	if (payload) sendAddPaymentInfoEvent(payload);
};
