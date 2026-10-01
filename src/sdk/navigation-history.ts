/**
 * Histórico de navegação do usuário (produtos visitados), salvo no localStorage.
 * Alimenta a seção "Vitrine Personalizada" — produtos mais visitados / vistos recentemente.
 */

const STORAGE_KEY = 'torra:viewed-products';
const MAX_ENTRIES = 50;

export interface ViewedProductEntry {
	/** productGroupID (ID do produto VTEX) */
	id: string;
	count: number;
	lastViewedAt: number;
}

export type ViewedProductsOrder = 'mostViewed' | 'recent';

const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const readViewedProducts = (): ViewedProductEntry[] => {
	if (!isBrowser()) return [];

	try {
		const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
		return Array.isArray(parsed) ? parsed.filter((entry) => entry && typeof entry.id === 'string') : [];
	} catch {
		return [];
	}
};

export const trackProductView = (productGroupID?: string) => {
	if (!isBrowser() || !productGroupID) return;

	const entries = readViewedProducts();
	const existing = entries.find((entry) => entry.id === productGroupID);
	const now = Date.now();

	if (existing) {
		existing.count += 1;
		existing.lastViewedAt = now;
	} else {
		entries.push({ id: productGroupID, count: 1, lastViewedAt: now });
	}

	const trimmed = entries.sort((a, b) => b.lastViewedAt - a.lastViewedAt).slice(0, MAX_ENTRIES);

	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
	} catch {
		// localStorage cheio/bloqueado: o histórico é apenas uma melhoria de experiência.
	}
};

export const getViewedProductIds = (order: ViewedProductsOrder = 'mostViewed', exclude: string[] = []): string[] => {
	const entries = readViewedProducts().filter((entry) => !exclude.includes(entry.id));

	entries.sort((a, b) =>
		order === 'recent' ? b.lastViewedAt - a.lastViewedAt : b.count - a.count || b.lastViewedAt - a.lastViewedAt,
	);

	return entries.map((entry) => entry.id);
};
