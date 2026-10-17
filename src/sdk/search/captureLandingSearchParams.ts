/**
 * Captura se a URL de entrada da busca já trazia `sort`.
 *
 * Não usar isto para decidir o default da /s: em produção a SearchResult é um chunk
 * separado, e o template do core já gravou `sort=score_desc` via `replaceState` quando
 * este módulo avalia. O default da busca lê `router.asPath` (não atualizado por esse
 * replace) em `usePLPContext`.
 */

declare global {
	interface Window {
		__landingSearchCaptured?: boolean;
		__landingSearchHadSort?: boolean;
	}
}

export function installCaptureLandingSearchParams(): void {
	if (typeof window === 'undefined') return;
	if (window.__landingSearchCaptured) return;

	window.__landingSearchCaptured = true;
	window.__landingSearchHadSort = new URLSearchParams(window.location.search).has('sort');
}

export function landingSearchHadSort(): boolean {
	if (typeof window === 'undefined') return true;
	return Boolean(window.__landingSearchHadSort);
}
