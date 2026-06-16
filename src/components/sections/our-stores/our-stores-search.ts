import type { AutocompleteOption } from './our-stores.types';
import type { OurStore } from '../../../sdk/partoo/our-stores/types';

export const normalizeString = (str: string) =>
	str
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim();

export const capitalizeFirstLetter = (string: string) => string.charAt(0).toUpperCase() + string.slice(1);

export const boldString = (str: string, find: string) => {
	const reg = new RegExp(`(${find})`, 'gi');
	return str.split('<b>').join('').split('</b>').join('').replace(reg, "<b class='font-bold'>$1</b>");
};

export const buildAutocompleteOptions = (
	stores: OurStore[],
	getValue: (store: OurStore) => string | undefined,
): AutocompleteOption[] => {
	const values = new Set<string>();

	stores.forEach((store) => {
		const value = getValue(store);
		if (value) {
			values.add(capitalizeFirstLetter(value));
		}
	});

	return Array.from(values).map((value) => ({
		value,
		label: value,
		match: false,
	}));
};

export const filterAutocomplete = (options: AutocompleteOption[], text: string): AutocompleteOption[] => {
	if (text.length <= 1) {
		return [];
	}

	const normalizedText = normalizeString(text);
	let hasMatch = false;

	const filtered = options.map((option) => {
		const match = normalizeString(option.value).includes(normalizedText);

		if (match) {
			hasMatch = true;
			return {
				value: option.value,
				label: boldString(option.value, text),
				match: true,
			};
		}

		return {
			value: option.value,
			label: option.value,
			match: false,
		};
	});

	return hasMatch ? filtered.filter((option) => option.match) : [];
};

export const filterStoresByAutocomplete = (
	allStores: OurStore[],
	neighborhoods: AutocompleteOption[],
	cities: AutocompleteOption[],
	streets: AutocompleteOption[],
): OurStore[] => {
	const matches: OurStore[] = [];

	allStores.forEach((store) => {
		neighborhoods.forEach((neighborhood) => {
			if (
				store.neighborhood &&
				neighborhood.match &&
				normalizeString(store.neighborhood) === normalizeString(neighborhood.value) &&
				!matches.includes(store)
			) {
				matches.push(store);
			}
		});

		cities.forEach((city) => {
			if (
				store.city &&
				city.match &&
				normalizeString(store.city) === normalizeString(city.value) &&
				!matches.includes(store)
			) {
				matches.push(store);
			}
		});

		streets.forEach((street) => {
			if (
				store.address_full &&
				street.match &&
				normalizeString(store.address_full) === normalizeString(street.value) &&
				!matches.includes(store)
			) {
				matches.push(store);
			}
		});
	});

	return matches;
};
