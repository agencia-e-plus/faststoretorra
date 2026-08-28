/**
 * Captura se a URL de entrada da busca já trazia `sort` — antes da hidratação e dos
 * writes do template Search do FastStore (que materializa `score_desc` por padrão).
 *
 * Na loja o default Deco/PLP é `release_desc`. Se o visitante entrou sem `sort`,
 * aplicamos esse default; se veio com `?sort=…` explícito, respeitamos.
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
