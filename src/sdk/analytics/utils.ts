/**
 * Helpers puros de analytics (sem side effects) — importáveis em testes `bun:test`.
 */

export const CURRENCY = 'BRL' as const;

/** Arredonda para 2 casas sem ruído de ponto flutuante (ex.: 59.989999999999995 → 59.99). */
export const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

const isEmptyValue = (value: unknown) => value === undefined || value === null || value === '';

/**
 * Remove recursivamente `undefined`, `null` e `''` (mantém `0` e `false`).
 * O GA4 trata string vazia como valor — o dataLayer não deve carregar campos vazios.
 */
export function compact<T>(value: T): T {
	if (Array.isArray(value)) {
		return value.filter((entry) => !isEmptyValue(entry)).map((entry) => compact(entry)) as T;
	}

	if (value !== null && typeof value === 'object') {
		const out: Record<string, unknown> = {};
		for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
			if (isEmptyValue(entry)) continue;
			out[key] = compact(entry);
		}
		return out as T;
	}

	return value;
}

/** `value` do GA4: Σ price × quantity, arredondado. */
export const sumValue = (items: ReadonlyArray<{ price?: number; quantity?: number }>) =>
	round2(items.reduce((total, item) => total + (item.price ?? 0) * (item.quantity ?? 1), 0));
