import { normalizeSearchSort } from '../../utils/normalizeSearchSort';

/**
 * Normaliza o param `sort` de URLs legadas (formato VTEX, com dois-pontos) para o formato do
 * FastStore (underscore) ANTES da hidratação.
 *
 * Contexto: URLs antigas da loja (banners, links de productCluster, resultados indexados
 * pelo Google) usam o formato legado da VTEX, ex.:
 *   /5843?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1
 *
 * O `@faststore/sdk` só aceita o formato underscore (`release_desc`). Numa PLP servida pelo
 * template do core (productCluster, coleção), o próprio core lê o `sort` da URL:
 * `ProductListingPage.useSearchParams` faz `const { asPath } = useRouter()` e
 * `parseSearchState(new URL(asPath, ...))`. O `parse` chama `isSearchSort` e, com
 * `sort=release:desc`, lança de forma síncrona
 *   [sdk]: Uknown sorting option release:desc
 * derrubando a PLP inteira (React #423 -> "client-side exception"). Por isso sanitizar só no
 * nosso hook `useSearchParamsFromPath` NÃO basta — ele só roda no branch não-template; o
 * template do core (não sobrescrivível em prod) re-parseia a URL crua.
 *
 * Fix: reescrevemos a URL (colon->underscore) antes da hidratação, para que o `asPath` que o
 * router deriva de `window.location` já chegue limpo ao core. Valores não mapeáveis têm o
 * `sort` removido, p/ o SDK cair no default — nunca deixamos um token inválido passar.
 *
 * TIMING: mesmo racional do `installSuppressInitialPlpUrl` — ancorado em
 * `src/sdk/analytics/index.ts`, importado estaticamente pelo `_app`. O grafo do `_app` é
 * avaliado ANTES da hidratação (e antes de o router singleton do Next ler a URL), então a
 * reescrita já aconteceu quando o core parseia o `asPath`. Também patcheamos push/replaceState
 * p/ cobrir navegação client-side p/ links legados (banner-mosaic, productCluster) sem reload.
 */

/**
 * Reescreve o param `sort` de uma URL quando necessário. Retorna a URL normalizada ou `null`
 * quando nada muda (sem `sort` ou já no formato válido).
 */
function normalizedUrl(input: string | URL, base: string): URL | null {
	const url = new URL(String(input), base);
	const raw = url.searchParams.get('sort');
	if (raw == null) return null;

	const normalized = normalizeSearchSort(raw);
	if (normalized === raw) return null; // já é um token válido -> nada a fazer

	if (normalized) url.searchParams.set('sort', normalized);
	else url.searchParams.delete('sort'); // desconhecido -> remove p/ o SDK usar o default

	return url;
}

export function installNormalizeLegacySortParam(): void {
	if (typeof window === 'undefined') return;

	const w = window as unknown as { __legacySortGuardInstalled?: boolean };
	if (w.__legacySortGuardInstalled) return;
	w.__legacySortGuardInstalled = true;

	// 1) Normaliza a URL atual ANTES da hidratação, p/ o core parsear um `asPath` válido.
	// Só a query muda (o sort é aplicado client-side), então não há mismatch de hidratação.
	const current = normalizedUrl(window.location.href, window.location.origin);
	if (current) {
		window.history.replaceState(window.history.state, '', current.pathname + current.search + current.hash);
	}

	// 2) Cobre navegação client-side p/ links legados que ainda apontam p/ o formato antigo.
	for (const method of ['replaceState', 'pushState'] as const) {
		const original = window.history[method].bind(window.history);
		window.history[method] = function (data: unknown, unused: string, url?: string | URL | null) {
			if (url != null) {
				const next = normalizedUrl(url, window.location.origin);
				if (next) {
					return original(data as never, unused, (next.pathname + next.search + next.hash) as never);
				}
			}
			return original(data as never, unused, url as never);
		};
	}
}
