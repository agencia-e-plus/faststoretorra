import { useMemo, type RefObject } from 'react';
import slugify from 'slugify';

import type { Product } from '../vtex/product';
import { useViewItemList } from './useViewItemList';

export interface ShelfItemListOptions {
	/** `itemListId` do CMS. */
	id?: string;
	/** `itemListName` do CMS. */
	name?: string;
	/** Título da vitrine — usado quando o CMS não define id/nome. */
	title?: string;
	fallbackId: string;
	fallbackName: string;
}

/**
 * Lista GA4 de uma vitrine: resolve id/nome (CMS → título → fallback), dispara
 * `view_item_list` quando a vitrine entra na tela e devolve o contexto para o `select_item`
 * / `add_to_cart` dos cards. Chamar antes de qualquer early return.
 */
export function useShelfItemList(
	ref: RefObject<Element | null>,
	products: Product[],
	{ id, name, title, fallbackId, fallbackName }: ShelfItemListOptions,
) {
	const itemList = useMemo(() => {
		const titleSlug = title ? slugify(title, { lower: true, strict: true }) : '';

		return {
			id: id?.trim() || titleSlug || fallbackId,
			name: name?.trim() || title?.trim() || fallbackName,
		};
	}, [id, name, title, fallbackId, fallbackName]);

	const listingKey = useMemo(() => products.map((product) => product.id).join(','), [products]);

	useViewItemList(ref, {
		products,
		listId: itemList.id,
		listName: itemList.name,
		listingKey,
	});

	return itemList;
}
