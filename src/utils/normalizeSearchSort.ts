import type { SearchState } from '@faststore/sdk';

type SearchSort = SearchState['sort'];

/**
 * Tokens de sort aceitos pelo `@faststore/sdk` (formato underscore). Espelha o allow-list do
 * SDK (`src/search/facets.ts`) e `src/components/sections/search-result/sort/index.ts`.
 */
const VALID_SORTS = new Set<string>([
	'price_desc',
	'price_asc',
	'orders_desc',
	'name_desc',
	'name_asc',
	'release_desc',
	'discount_desc',
	'score_desc',
]);

/**
 * Normaliza um valor cru de `sort` vindo da URL para um token válido do FastStore.
 *
 * URLs legadas da loja (banners, links de productCluster, resultados indexados) usam o
 * formato da VTEX com dois-pontos — ex.: `sort=release:desc` — enquanto o `@faststore/sdk`
 * só aceita o formato com underscore (`release_desc`). Ao ler esse valor via
 * `parseSearchState`, o SDK lança `Uknown sorting option release:desc` de forma síncrona,
 * derrubando a PLP inteira (React #423 -> "client-side exception").
 *
 * Regras:
 * - valor já válido -> retorna como está;
 * - formato legado (`:` -> `_`) que resolve p/ um token válido -> converte;
 * - qualquer outra coisa (vazio, desconhecido) -> `undefined`, p/ o chamador cair no default.
 */
export function normalizeSearchSort(raw: string | null | undefined): SearchSort | undefined {
	if (!raw) return undefined;
	if (VALID_SORTS.has(raw)) return raw as SearchSort;

	const underscored = raw.replace(':', '_');
	if (VALID_SORTS.has(underscored)) return underscored as SearchSort;

	return undefined;
}
