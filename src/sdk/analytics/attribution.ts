import type { ListContext } from './item';

/**
 * Guarda a lista de origem do último `select_item` por productGroupID para atribuir
 * `view_item` / `add_to_cart` na PDP. O `item_id` do card (SKU padrão) costuma diferir do
 * SKU escolhido na PDP, então a atribuição automática do GA4 não liga os eventos.
 */

const PREFIX = 'torra:ga4:list:';
const TTL_MS = 30 * 60 * 1000;

type StoredAttribution = ListContext & { at: number };

export function saveListAttribution(productGroupID: string | undefined, context: ListContext): void {
	if (!productGroupID || typeof window === 'undefined') return;
	if (!context.item_list_id && !context.item_list_name) return;

	try {
		const value: StoredAttribution = { ...context, at: Date.now() };
		window.sessionStorage.setItem(PREFIX + productGroupID, JSON.stringify(value));
	} catch {
		/* storage indisponível (modo privado / quota) */
	}
}

export function readListAttribution(productGroupID: string | undefined): ListContext | undefined {
	if (!productGroupID || typeof window === 'undefined') return undefined;

	try {
		const raw = window.sessionStorage.getItem(PREFIX + productGroupID);
		if (!raw) return undefined;

		const { at, item_list_id, item_list_name, index } = JSON.parse(raw) as StoredAttribution;
		if (typeof at !== 'number' || Date.now() - at > TTL_MS) {
			window.sessionStorage.removeItem(PREFIX + productGroupID);
			return undefined;
		}

		return { item_list_id, item_list_name, index };
	} catch {
		return undefined;
	}
}
