import { session } from '../../../discovery.config';

const { currency, locale } = session;
const CURRENCY = currency.code;
const LOCALE = locale;

const formatters = new Map<string, Intl.NumberFormat>();

const formatter = (currency: string, locale: string) => {
	const key = `${currency}::${locale}`;

	if (!formatters.has(key)) {
		formatters.set(
			key,
			new Intl.NumberFormat(locale, {
				style: 'currency',
				currency,
			}),
		);
	}

	return formatters.get(key) as Intl.NumberFormat;
};

export const formatPrice = (price: number, currency = CURRENCY, locale = LOCALE) => {
	return formatter(currency, locale).format(price);
};

/** Parses CMS money values that may arrive as number or BR/US string (e.g. "199,99"). */
export const parseMoneyValue = (value: unknown): number | undefined => {
	if (typeof value === 'number') {
		return Number.isFinite(value) ? value : undefined;
	}

	if (typeof value !== 'string') return undefined;

	const trimmed = value.trim();
	if (!trimmed) return undefined;

	const normalized = trimmed.includes(',') ? trimmed.replace(/\./g, '').replace(',', '.') : trimmed;
	const parsed = Number(normalized);

	return Number.isFinite(parsed) ? parsed : undefined;
};

export const formatShippingEstimate = (estimate: string) => {
	const [, time, type] = estimate.split(/(\d+)/);
	const isSingular = time === '1';
	const timeValue = parseInt(time, 10);

	if (timeValue === 0) {
		return 'Hoje até as 20hs';
	}

	if (type === 'bd') return `${time} ${isSingular ? 'dia útil' : 'dias úteis'}`;
	if (type === 'd') return `${time} ${isSingular ? 'dia' : 'dias'}`;
	if (type === 'h') return `${time} ${isSingular ? 'hora' : 'horas'}`;

	return estimate;
};

export const isValidEmail = (email: string) => {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
