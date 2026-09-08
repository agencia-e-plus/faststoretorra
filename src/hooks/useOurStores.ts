'use client';

import { useCallback, useEffect, useState } from 'react';

import { OurStoresDocument } from 'src/faststore/api';
import { useLazyQuery_unstable as useLazyQuery } from 'src/faststore/experimental';

import type { OurStore } from '../sdk/partoo/our-stores/types';

interface OurStoresQueryData {
	ourStores: GraphQLOurStore[];
}

interface GraphQLOurStore {
	name: string;
	city: string;
	address2?: string | null;
	addressFull: string;
	zipcode: string;
	region?: string | null;
	openHours: {
		monday: string[];
		tuesday: string[];
		wednesday: string[];
		thursday: string[];
		friday: string[];
		saturday: string[];
		sunday: string[];
	};
	specificHours: {
		open: Array<{ startsAt: string; openHours: string[] }>;
		close: Array<{ startsAt: string; openHours: string[] }>;
	};
	contacts: Array<{
		email?: string | null;
		phoneNumbers: string[];
		name?: string | null;
		fax?: string | null;
		partooPhoneNumber?: string | null;
	}>;
	dist: number;
	lat: number;
	lon: number;
	neighborhood?: string | null;
	customFields: Array<{
		id: number;
		type: string;
		order: number;
		name: string;
		value?: string | null;
	}>;
	status: string;
}

function mapGraphQLStore(store: GraphQLOurStore): OurStore {
	return {
		name: store.name,
		city: store.city,
		address2: store.address2 ?? undefined,
		address_full: store.addressFull,
		zipcode: store.zipcode,
		region: store.region ?? undefined,
		open_hours: store.openHours,
		specific_hours: {
			open: store.specificHours.open.map((hour) => ({
				starts_at: hour.startsAt,
				open_hours: hour.openHours,
			})),
			close: store.specificHours.close.map((hour) => ({
				starts_at: hour.startsAt,
				open_hours: hour.openHours,
			})),
		},
		contacts: store.contacts.map((contact) => ({
			email: contact.email ?? undefined,
			phone_numbers: contact.phoneNumbers,
			name: contact.name ?? undefined,
			fax: contact.fax ?? undefined,
			partoo_phone_number: contact.partooPhoneNumber ?? undefined,
		})),
		dist: store.dist,
		lat: store.lat,
		lon: store.lon,
		neighborhood: store.neighborhood ?? undefined,
		custom_fields: store.customFields.map((field) => ({
			id: field.id,
			type: field.type,
			order: field.order,
			name: field.name,
			value: field.value ?? undefined,
		})),
		status: store.status,
	};
}

export interface UseOurStoresResult {
	stores: OurStore[];
	loading: boolean;
	error: Error | null;
	refetch: (coords?: { lat: number; lon: number }) => void;
}

type OurStoresQueryVariables = {
	lat?: number;
	lon?: number;
};

export const useOurStores = (): UseOurStoresResult => {
	const [stores, setStores] = useState<OurStore[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<Error | null>(null);

	const [fetchStores, { data, error: queryError }] = useLazyQuery<OurStoresQueryData, OurStoresQueryVariables>(
		OurStoresDocument,
		{},
	);

	const loadStores = useCallback(
		(coords?: { lat: number; lon: number }) => {
			setLoading(true);
			setError(null);

			void fetchStores(coords ?? {});
		},
		[fetchStores],
	);

	useEffect(() => {
		loadStores();

		if (typeof navigator !== 'undefined' && navigator.geolocation) {
			navigator.geolocation.getCurrentPosition(
				(position) => {
					loadStores({
						lat: position.coords.latitude,
						lon: position.coords.longitude,
					});
				},
				() => undefined,
			);
		}
	}, [loadStores]);

	useEffect(() => {
		if (data?.ourStores) {
			setStores(data.ourStores.map(mapGraphQLStore));
			setLoading(false);
		}
	}, [data]);

	useEffect(() => {
		if (queryError) {
			setError(queryError);
			setLoading(false);
		}
	}, [queryError]);

	return {
		stores,
		loading,
		error,
		refetch: loadStores,
	};
};
