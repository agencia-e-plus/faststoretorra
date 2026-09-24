import type { ShippingSla } from '@faststore/core/api';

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

const getSlaKey = (sla: ShippingSla) => sla.id ?? sla.carrier ?? '';

const getDisplayName = (slaKey: string) => {
	const matcher = SLA_MATCHERS.find(({ regexList }) => regexList.some((regex) => regex.test(slaKey)));

	if (!matcher) return slaKey;

	return slaKey.replace(matcher.regexList[0], matcher.label);
};

export const isLocker = (friendlyName: string) => /locker/i.test(friendlyName);

export const findMinorDistance = <T extends { sla: ShippingSla }>(pickups: T[]): T | undefined =>
	pickups.reduce<T | undefined>((acc, cur) => {
		if (!acc) return cur;

		const accDistance = acc.sla.pickupDistance ?? 0;
		const curDistance = cur.sla.pickupDistance ?? 0;

		return curDistance < accDistance ? cur : acc;
	}, undefined);

type PickupWithSla = {
	id: string;
	friendlyName: string;
	sla: ShippingMethod;
};

export const getDeliveryMethods = (slas: ShippingSla[]): ShippingMethod[] => {
	const slasMapDelivery = new Map<string, ShippingMethod>();

	slas.filter((sla) => sla.deliveryChannel === 'delivery').forEach((sla) => {
		const slaKey = getSlaKey(sla);
		const displayName = getDisplayName(slaKey);

		if (slasMapDelivery.has(slaKey)) {
			const oldSla = slasMapDelivery.get(slaKey)!;

			slasMapDelivery.set(slaKey, {
				...oldSla,
				displayName,
				price: (oldSla.price ?? 0) + (sla.price ?? 0),
			});
		} else {
			slasMapDelivery.set(slaKey, { ...sla, displayName });
		}
	});

	return Array.from(slasMapDelivery.values());
};

export const getSlasMapPickup = (slas: ShippingSla[]): { shops: PickupWithSla[]; lockers: PickupWithSla[] } => {
	const pickupsMap = new Map<string, ShippingSla>();

	slas.filter((sla) => sla.deliveryChannel === 'pickup-in-point').forEach((sla) => {
		const key = sla.pickupPointId ?? sla.id ?? '';

		if (!key) return;

		if (pickupsMap.has(key)) {
			const oldSla = pickupsMap.get(key)!;

			pickupsMap.set(key, {
				...oldSla,
				price: (oldSla.price ?? 0) + (sla.price ?? 0),
			});
		} else {
			pickupsMap.set(key, sla);
		}
	});

	const pickUps = Array.from(pickupsMap.entries()).map(([id, sla]) => {
		const slaKey = getSlaKey(sla);

		return {
			id,
			friendlyName: sla.pickupStoreInfo?.friendlyName ?? sla.name ?? '',
			sla: { ...sla, displayName: getDisplayName(slaKey) },
		};
	});

	if (!pickUps.length) {
		return { shops: [], lockers: [] };
	}

	return {
		shops: pickUps.filter((pickup) => !isLocker(pickup.friendlyName)),
		lockers: pickUps.filter((pickup) => isLocker(pickup.friendlyName)),
	};
};

export const getShippingMethods = (slas: ShippingSla[], renderOnlyShipping?: boolean): ShippingMethod[] => {
	const slasMapDelivery = getDeliveryMethods(slas);
	const { shops, lockers } = getSlasMapPickup(slas);
	const closestShop = findMinorDistance(shops);
	const closestLocker = findMinorDistance(lockers);

	let methods: ShippingMethod[] = [
		...slasMapDelivery,
		...(closestShop ? [closestShop.sla] : []),
		...(closestLocker ? [closestLocker.sla] : []),
	];

	if (renderOnlyShipping) {
		methods = methods.filter((method) => method.deliveryChannel !== 'pickup-in-point');
	}

	return methods;
};

export const getMinDeliveryPrice = (slas: ShippingSla[]): number | null => {
	const deliveries = slas.filter((sla) => sla.deliveryChannel === 'delivery');

	if (!deliveries.length) return null;

	return deliveries.reduce((acc, cur) => {
		const price = cur.price ?? 0;
		return price < acc ? price : acc;
	}, deliveries[0].price ?? 0);
};

export const getMinCartDeliveryPrice = (logisticsInfo: Array<{ slas: ShippingSla[] }>): number | null => {
	if (!logisticsInfo.length) return null;

	return logisticsInfo.reduce<number | null>((total, info) => {
		const itemPrice = getMinDeliveryPrice(info.slas);

		return total == null || itemPrice == null ? null : total + itemPrice;
	}, 0);
};

export const validatePostalCode = (postalCode: string) => {
	if (!postalCode) return 'Insira um CEP';
	if (postalCode.length !== 9) return 'O CEP deve conter 8 dígitos';

	return '';
};

export const formatPostalCodeInput = (value: string) => value.replace(/\D/g, '').replace(/^(\d{5})(\d)/, '$1-$2');
