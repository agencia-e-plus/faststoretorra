'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { gql } from '@faststore/core/api';
import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import type { OurStore } from '../sdk/partoo/our-stores/types';

interface OurStoresQueryData {
	ourStores: GraphQLOurStore[];
}

interface OurStoresVariables {
	lat?: number;
	lon?: number;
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

const ourStoresQuery = gql(`
  query OurStores($lat: Float, $lon: Float) {
    ourStores(lat: $lat, lon: $lon) {
      name
      city
      address2
      addressFull
      zipcode
      region
      openHours {
        monday
        tuesday
        wednesday
        thursday
        friday
        saturday
        sunday
      }
      specificHours {
        open {
          startsAt
          openHours
        }
        close {
          startsAt
          openHours
        }
      }
      contacts {
        email
        phoneNumbers
        name
        fax
        partooPhoneNumber
      }
      dist
      lat
      lon
      neighborhood
      customFields {
        id
        type
        order
        name
        value
      }
      status
    }
  }
`);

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

const GEOLOCATION_TIMEOUT_MS = 8000;

export const useOurStores = (): UseOurStoresResult => {
	const [stores, setStores] = useState<OurStore[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<Error | null>(null);
	const requestIdRef = useRef(0);

	const [fetchStores] = useLazyQuery<OurStoresQueryData, OurStoresVariables>(ourStoresQuery, {});
	// useLazyQuery returns a new function on every render; keep it in a ref so
	// loadStores stays stable and the effect below doesn't refetch in a loop.
	const fetchStoresRef = useRef(fetchStores);
	fetchStoresRef.current = fetchStores;

	const loadStores = useCallback(
		(coords?: { lat: number; lon: number }) => {
			const requestId = ++requestIdRef.current;
			setLoading(true);
			setError(null);

			void fetchStoresRef.current(coords ? { lat: coords.lat, lon: coords.lon } : {})
				.then((result) => {
					if (requestId !== requestIdRef.current) return;

					if (result?.ourStores) {
						setStores(result.ourStores.map(mapGraphQLStore));
					}
				})
				.catch((queryError: unknown) => {
					if (requestId !== requestIdRef.current) return;
					setError(queryError instanceof Error ? queryError : new Error(String(queryError)));
				})
				.finally(() => {
					if (requestId === requestIdRef.current) {
						setLoading(false);
					}
				});
		},
		[],
	);

	useEffect(() => {
		let cancelled = false;

		const loadWithoutCoords = () => {
			if (!cancelled) {
				loadStores();
			}
		};

		if (typeof navigator === 'undefined' || !navigator.geolocation) {
			loadWithoutCoords();
			return () => {
				cancelled = true;
			};
		}

		const timeoutId = window.setTimeout(loadWithoutCoords, GEOLOCATION_TIMEOUT_MS);

		navigator.geolocation.getCurrentPosition(
			(position) => {
				window.clearTimeout(timeoutId);
				if (cancelled) return;

				loadStores({
					lat: position.coords.latitude,
					lon: position.coords.longitude,
				});
			},
			() => {
				window.clearTimeout(timeoutId);
				loadWithoutCoords();
			},
			{
				enableHighAccuracy: false,
				timeout: GEOLOCATION_TIMEOUT_MS,
				maximumAge: 60_000,
			},
		);

		return () => {
			cancelled = true;
			window.clearTimeout(timeoutId);
		};
	}, [loadStores]);

	return {
		stores,
		loading,
		error,
		refetch: loadStores,
	};
};
