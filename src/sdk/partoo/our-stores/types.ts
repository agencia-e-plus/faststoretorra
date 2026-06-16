export interface OpenHours {
	monday: string | string[];
	tuesday: string | string[];
	wednesday: string | string[];
	thursday: string | string[];
	friday: string | string[];
	saturday: string | string[];
	sunday: string | string[];
}

export interface SpecificHourEntry {
	starts_at: string;
	open_hours: string[];
}

export interface SpecificHours {
	open: SpecificHourEntry[];
	close: SpecificHourEntry[];
}

export interface StoreContact {
	email?: string;
	phone_numbers: string[];
	name?: string;
	fax?: string;
	partoo_phone_number?: string;
}

export interface StoreCustomField {
	id: number;
	type: string;
	order: number;
	name: string;
	value?: string;
}

export interface OurStore {
	name: string;
	city: string;
	address2?: string;
	address_full: string;
	zipcode: string;
	region?: string;
	open_hours: OpenHours;
	specific_hours: SpecificHours;
	contacts: StoreContact[];
	dist: number;
	lat: number;
	lon: number;
	neighborhood?: string;
	custom_fields: StoreCustomField[];
	status: string;
}
