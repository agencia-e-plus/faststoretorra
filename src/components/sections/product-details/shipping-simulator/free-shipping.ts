export interface FreeShippingPostalCodeRange {
	/** CEP inicial da faixa (ex.: 01000-000). */
	from: string;
	/** CEP final da faixa (ex.: 19999-999). */
	to: string;
	/** Identificação da faixa no painel (ex.: SP). */
	label?: string;
}

export interface FreeShippingNoticeText {
	/** Primeira linha. `{valor}` é trocado pelo valor que falta. */
	text?: string;
	/** Segunda linha, em negrito. */
	highlight?: string;
}

export interface FreeShippingNoticeConfig {
	enabled?: boolean;
	reached?: FreeShippingNoticeText;
	missing?: FreeShippingNoticeText;
	postalCodeRanges?: FreeShippingPostalCodeRange[];
	excludedCategories?: string[];
}

export const FREE_SHIPPING_VALUE_TOKEN = '{valor}';

export const DEFAULT_FREE_SHIPPING_REACHED: Required<FreeShippingNoticeText> = {
	text: 'Adicione este produto e aproveite',
	highlight: 'frete grátis no seu pedido',
};

export const DEFAULT_FREE_SHIPPING_MISSING: Required<FreeShippingNoticeText> = {
	text: 'Adicione este produto e faltarão {valor}',
	highlight: 'para ganhar o seu frete grátis!',
};

/** Sul e Sudeste. */
export const DEFAULT_FREE_SHIPPING_RANGES: FreeShippingPostalCodeRange[] = [
	{ label: 'SP', from: '01000-000', to: '19999-999' },
	{ label: 'RJ', from: '20000-000', to: '28999-999' },
	{ label: 'ES', from: '29000-000', to: '29999-999' },
	{ label: 'MG', from: '30000-000', to: '39999-999' },
	{ label: 'PR', from: '80000-000', to: '87999-999' },
	{ label: 'SC', from: '88000-000', to: '89999-999' },
	{ label: 'RS', from: '90000-000', to: '99999-999' },
];

export const DEFAULT_FREE_SHIPPING_EXCLUDED_CATEGORIES = ['Casa'];

const toPostalCodeNumber = (postalCode: string) => {
	const digits = postalCode.replace(/\D/g, '');
	return digits.length === 8 ? Number(digits) : null;
};

export const isPostalCodeInRanges = (postalCode: string, ranges: FreeShippingPostalCodeRange[]) => {
	const value = toPostalCodeNumber(postalCode);
	if (value == null) return false;

	return ranges.some((range) => {
		const from = toPostalCodeNumber(range?.from ?? '');
		const to = toPostalCodeNumber(range?.to ?? '');
		return from != null && to != null && value >= Math.min(from, to) && value <= Math.max(from, to);
	});
};

const normalize = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.trim()
		.toLowerCase();

export const isCategoryExcluded = (categoryNames: string[], excludedCategories: string[]) => {
	const excluded = new Set(excludedCategories.filter(Boolean).map(normalize));
	return categoryNames.some((name) => excluded.has(normalize(name)));
};

/**
 * Valor que ainda falta para o frete grátis depois de adicionar o produto ao carrinho
 * (0 = já ganha). `null` quando a regra não vale para o CEP/produto.
 */
export const getFreeShippingRemaining = ({
	postalCode,
	cartSubtotal,
	productPrice,
	target,
	categoryNames,
	config,
}: {
	postalCode: string;
	cartSubtotal: number;
	productPrice: number;
	target?: number;
	categoryNames: string[];
	config?: FreeShippingNoticeConfig;
}): number | null => {
	if (config?.enabled === false) return null;
	if (!target || !Number.isFinite(target) || !Number.isFinite(cartSubtotal) || !Number.isFinite(productPrice)) {
		return null;
	}

	const ranges = config?.postalCodeRanges?.length ? config.postalCodeRanges : DEFAULT_FREE_SHIPPING_RANGES;
	const excludedCategories = config?.excludedCategories ?? DEFAULT_FREE_SHIPPING_EXCLUDED_CATEGORIES;

	if (!isPostalCodeInRanges(postalCode, ranges)) return null;
	if (isCategoryExcluded(categoryNames, excludedCategories)) return null;

	const remaining = target - (cartSubtotal + productPrice);

	// Arredonda para centavos: 199.99 - 199.99000001 não deve virar "falta R$ 0,00".
	return Math.max(0, Math.round(remaining * 100) / 100);
};
