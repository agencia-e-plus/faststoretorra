import { normalizeSearchSort } from '../../utils/normalizeSearchSort';

/**
 * Normaliza o param `sort` legado da VTEX (formato com dois-pontos) para o formato do FastStore
 * (underscore), cobrindo os dois caminhos de entrada numa URL legada.
 *
 * Contexto: URLs antigas da loja (banners, links de productCluster, resultados indexados
 * pelo Google) usam o formato legado da VTEX, ex.:
 *   /5843?PS=36&map=productClusterIds&O=OrderByReleaseDateDESC&sort=release%3Adesc&page=1
 *
 * O `@faststore/sdk` só aceita o formato underscore (`release_desc`). Um provider de busca do
 * core, renderizado eager dentro do `_app`, lê o `sort` da URL na hidratação
 * (`parseSearchState(new URL(useRouter().asPath, ...))`); com `sort=release:desc`, `isSearchSort`
 * lança de forma síncrona
 *   [sdk]: Uknown sorting option release:desc
 * derrubando a página inteira (React #423 -> "client-side exception"). Acontece em QUALQUER rota
 * com o sort legado (home, PLP nomeada, cluster), não só nas PLPs de template.
 *
 * TIMING — por que não dá p/ prevenir: a premissa antiga ("`_app` importa
 * `src/sdk/analytics/index.ts` estaticamente, logo o install roda ANTES da hidratação") é FALSA
 * no build v4. Verificado no bundle de produção: o `_buildManifest` lista `/_app -> []` e o chunk
 * do guard é dependência do `/[...slug]`; `_app-*.js` não contém nenhum símbolo de `sdk/analytics`.
 * `sdk/analytics` só é importado por SEÇÕES (ProductShelf/SearchResult/…), então este install é
 * avaliado LAZY — depois de o Next já ter capturado o `asPath` cru no `createRouter` e de o
 * provider do core já ter lançado. Nenhum módulo da loja roda antes desse parse; prevenir o crash
 * SEM flash exige um redirect no servidor.
 *
 * Fix primário (sem flash): redirect 308 em `discovery.config.js` (`redirects`) normaliza o `sort`
 * legado no SERVIDOR, antes de qualquer JS — o cold load já chega limpo e o core nunca vê o token
 * inválido. Este módulo é o FALLBACK client-side, caso o redirect não pegue (p/ ex. se o build do
 * FastStore não repassar `redirects`): quando o install roda num cold load cujo `sort` ainda está
 * legado, o core JÁ leu o `asPath` cru e travou — um `replaceState` silencioso não conserta o
 * `asPath` já capturado. Então forçamos `location.replace` na URL normalizada: o reload faz o core
 * reparsear um `sort` válido (o mesmo refresh manual, automatizado — pisca a tela de erro e abre
 * sozinho). Idempotente: a URL limpa não dispara novo replace (sort válido -> `normalizedUrl`
 * devolve `null`), então não há loop. Quando o redirect 308 funciona, este fallback fica dormente.
 *
 * Navegação client-side (SPA) NÃO recarrega: links legados passam pelo patch de push/replaceState
 * abaixo, que normaliza a URL antes de o core lê-la — sem crash e sem reload.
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

	// 1) Cold load com sort legado: o core (provider eager no `_app`) já leu o `asPath` cru e
	// travou antes deste install rodar (ver TIMING no topo). `replaceState` não conserta o
	// `asPath` já capturado -> forçamos um reload na URL normalizada p/ o core reparsear um sort
	// válido. Idempotente (a URL limpa não volta a normalizar), logo sem loop.
	const current = normalizedUrl(window.location.href, window.location.origin);
	if (current) {
		window.location.replace(current.pathname + current.search + current.hash);
		return; // navegação em curso; nada mais a instalar nesta página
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
