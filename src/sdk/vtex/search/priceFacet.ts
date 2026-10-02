import { formatPrice } from '../../format';

export type PriceFilterMode = 'ranges' | 'slider';

export const DEFAULT_PRICE_FILTER_MODE: PriceFilterMode = 'ranges';

export function resolvePriceFilterMode(mode: string | null | undefined): PriceFilterMode {
	return mode === 'slider' ? 'slider' : DEFAULT_PRICE_FILTER_MODE;
}

export function isPriceFacet(facet: { key?: string | null }): boolean {
	return facet.key?.toLowerCase() === 'price';
}

export function readPriceRanges(facet: { ranges?: PriceFacetRange[] | null }): PriceFacetRange[] {
	return Array.isArray(facet.ranges) ? facet.ranges : [];
}

export type PriceFacetRange = {
	from: number;
	to: number;
	quantity: number;
	selected: boolean;
};

export type PriceFacetValue = {
	from: number;
	to: number;
};

type RawPriceRangeValue = {
	quantity?: number | null;
	selected?: boolean | null;
	range?: {
		from?: number | null;
		to?: number | null;
	} | null;
};

const isRawPriceRangeValue = (value: unknown): value is RawPriceRangeValue =>
	typeof value === 'object' && value !== null;

/**
 * Faixas discretas do facet PRICERANGE, ordenadas por preço.
 * A Intelligent Search manda cada item com `range.from` / `range.to` (`name` costuma vir vazio).
 */
export function mapPriceRanges(values: unknown): PriceFacetRange[] {
	if (!Array.isArray(values)) return [];

	const ranges: PriceFacetRange[] = [];

	for (const value of values) {
		if (!isRawPriceRangeValue(value)) continue;

		const from = value.range?.from;
		const to = value.range?.to;

		if (typeof from !== 'number' || typeof to !== 'number') continue;
		if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) continue;

		ranges.push({
			from,
			to,
			quantity: typeof value.quantity === 'number' ? value.quantity : 0,
			selected: value.selected === true,
		});
	}

	return ranges.sort((a, b) => a.from - b.from || a.to - b.to);
}

const PRICE_MATCH_EPSILON = 0.001;

/** Valor de facet no formato original da Intelligent Search (`from:to`). */
export function formatPriceFacetValue(from: number, to: number): string {
	return `${from}:${to}`;
}

/**
 * Aceita o valor original (`12.99:50`) e o do slider (`12.99-to-50.00`).
 */
export function parsePriceFacetValue(value: string): PriceFacetValue | null {
	const normalized = value.trim().replace('-to-', ':');
	const parts = normalized.split(':');

	if (parts.length !== 2) return null;

	const from = Number(parts[0]);
	const to = Number(parts[1]);

	if (!Number.isFinite(from) || !Number.isFinite(to)) return null;

	return { from, to };
}

export function priceFacetValuesMatch(value: string, from: number, to: number): boolean {
	const parsed = parsePriceFacetValue(value);
	if (!parsed) return false;

	return Math.abs(parsed.from - from) < PRICE_MATCH_EPSILON && Math.abs(parsed.to - to) < PRICE_MATCH_EPSILON;
}

export function formatPriceRangeLabel(from: number, to: number): string {
	return `De ${formatPrice(from)} até ${formatPrice(to)}`;
}
