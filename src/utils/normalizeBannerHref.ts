import { normalizeSearchSort } from './normalizeSearchSort';

const INTERNAL_HOSTS = new Set([
	'localhost',
	'127.0.0.1',
	'faststore.lojastorra.com.br',
	'www.lojastorra.com.br',
	'lojastorra.com.br',
	'torratorra.com.br',
	'torrafaststore.vtex.app',
]);

const DEFAULT_ORIGIN = 'https://faststore.lojastorra.com.br';

/**
 * Indica se o href aponta para uma rota interna da loja (path relativo ou host conhecido).
 */
export function isInternalBannerHref(href: string): boolean {
	if (!href || href.startsWith('#')) return false;
	if (href.startsWith('/') && !href.startsWith('//')) return true;
	if (href.startsWith('mailto:') || href.startsWith('tel:')) return false;

	try {
		return INTERNAL_HOSTS.has(new URL(href).hostname);
	} catch {
		return false;
	}
}

/**
 * Normaliza URLs de banner antes da navegação:
 * - converte `sort` legado (`release:desc`) para o formato do FastStore (`release_desc`);
 * - reduz URLs absolutas da loja para path relativo (melhor para Link/SPA).
 *
 * Evita cold load com sort inválido + `location.replace` no Safari mobile.
 */
export function normalizeBannerHref(href: string, base = DEFAULT_ORIGIN): string {
	if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
		return href;
	}

	let url: URL;
	try {
		url = new URL(href, base);
	} catch {
		return href;
	}

	const rawSort = url.searchParams.get('sort');
	if (rawSort != null) {
		const normalized = normalizeSearchSort(rawSort);
		if (normalized) url.searchParams.set('sort', normalized);
		else url.searchParams.delete('sort');
	}

	if (INTERNAL_HOSTS.has(url.hostname)) {
		return url.pathname + url.search + url.hash;
	}

	return url.toString();
}
