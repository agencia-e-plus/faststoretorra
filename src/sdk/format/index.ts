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

export const isValidEmail = (email: string) => {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
