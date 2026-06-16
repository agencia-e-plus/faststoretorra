import { listOurStores } from '../../../../sdk/partoo/our-stores';
import type { OurStore } from '../../../../sdk/partoo/our-stores/types';

function toStringArray(value: string | string[] | undefined): string[] {
	if (!value) return [];
	return Array.isArray(value) ? value : [value];
}

function mapStore(store: OurStore) {
	return {
		name: store.name,
		city: store.city,
		address2: store.address2,
		addressFull: store.address_full,
		zipcode: store.zipcode,
		region: store.region,
		openHours: {
			monday: toStringArray(store.open_hours.monday),
			tuesday: toStringArray(store.open_hours.tuesday),
			wednesday: toStringArray(store.open_hours.wednesday),
			thursday: toStringArray(store.open_hours.thursday),
			friday: toStringArray(store.open_hours.friday),
			saturday: toStringArray(store.open_hours.saturday),
			sunday: toStringArray(store.open_hours.sunday),
		},
		specificHours: {
			open: store.specific_hours.open.map((hour) => ({
				startsAt: hour.starts_at,
				openHours: hour.open_hours,
			})),
			close: store.specific_hours.close.map((hour) => ({
				startsAt: hour.starts_at,
				openHours: hour.open_hours,
			})),
		},
		contacts: store.contacts.map((contact) => ({
			email: contact.email,
			phoneNumbers: contact.phone_numbers,
			name: contact.name,
			fax: contact.fax,
			partooPhoneNumber: contact.partoo_phone_number,
		})),
		dist: store.dist,
		lat: store.lat,
		lon: store.lon,
		neighborhood: store.neighborhood,
		customFields: store.custom_fields,
		status: store.status,
	};
}

export const ourStoresResolver = {
	Query: {
		ourStores: async (_: unknown, args: { lat?: number; lon?: number }) => {
			const stores = await listOurStores(args.lat, args.lon);
			return stores.map(mapStore);
		},
	},
};
