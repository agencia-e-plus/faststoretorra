import { ShippingSla } from '@faststore/core/api';

export type ShippingMethod = ShippingSla & { displayName: string };

interface SlaMatcher {
	label: string;
	regexList: RegExp[];
}

const SLA_MATCHERS: SlaMatcher[] = [
	{ label: 'Expresso', regexList: [/^(EXPRESSO)/i] },
	{ label: 'Torra Express', regexList: [/^(TORRA EXPRESS)/i] },
	{ label: 'Correios', regexList: [/^(CORREIOS)/i] },
	{ label: 'Normal', regexList: [/^(NORMAL)/i] },
	{ label: 'Retire em Locker', regexList: [/^(Clique Retire).+/i] },
	{ label: 'Lojas Torra $1', regexList: [/^Lojas Torra_(.+) \(.+/i] },
];

const getDisplayName = (carrier: string) => {
	const matcher = SLA_MATCHERS.find(({ regexList }) => regexList.some((regex) => regex.test(carrier)));

	if (!matcher) return carrier;

	return carrier.replace(matcher.regexList[0], matcher.label);
};

export const getDeliveryMethods = (slas: ShippingSla[]): ShippingMethod[] => {
	const slasMapDelivery = new Map<string, ShippingMethod>();

	slas.filter((sla) => sla.deliveryChannel === 'delivery').forEach((sla) => {
		const carrier = sla.carrier ?? '';
		const displayName = getDisplayName(carrier);

		if (slasMapDelivery.has(carrier)) {
			const oldSla = slasMapDelivery.get(carrier)!;

			slasMapDelivery.set(carrier, {
				...oldSla,
				displayName,
				price: (oldSla.price ?? 0) + (sla.price ?? 0),
			});
		} else {
			slasMapDelivery.set(carrier, { ...sla, displayName });
		}
	});

	return Array.from(slasMapDelivery.values());
};

export const validatePostalCode = (postalCode: string) => {
	if (!postalCode) return 'Insira um CEP';
	if (postalCode.length !== 9) return 'O CEP deve conter 8 dígitos';

	return '';
};

export const formatPostalCodeInput = (value: string) => value.replace(/\D/g, '').replace(/^(\d{5})(\d)/, '$1-$2');
