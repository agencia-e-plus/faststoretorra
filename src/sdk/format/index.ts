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

export const formatPrice = (price: number, currency = 'BRL', locale = 'pt-BR') => {
	return formatter(currency, locale).format(price);
};
