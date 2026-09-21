import { useCallback, useEffect, useRef, type RefObject } from 'react';

import type { Product } from '../vtex/product';
import { sendViewItemListEvent } from './events';
import { getPageScope } from './scope';

export interface UseViewItemListOptions {
	products: Product[];
	listId: string;
	listName: string;
	categories?: string[];
	/** Muda quando filtros, ordenação ou URL da listagem mudam — reinicia o envio. */
	listingKey: string;
	isLoading?: boolean;
	threshold?: number;
}

/** Ids já reportados por `escopo|lista|listingKey` — sobrevive a remounts e ao Strict Mode. */
const sentIdsByList = new Map<string, Set<string>>();
let sentIdsScope = -1;

const sentIdsFor = (listKey: string) => {
	const scope = getPageScope();
	if (scope !== sentIdsScope) {
		sentIdsByList.clear();
		sentIdsScope = scope;
	}

	let sent = sentIdsByList.get(listKey);
	if (!sent) {
		sent = new Set();
		sentIdsByList.set(listKey, sent);
	}
	return sent;
};

/**
 * Dispara `view_item_list` quando a vitrine entra no viewport, em vez de `onLoad` no
 * container — que no React repete a cada imagem carregada e reenvia a listagem inteira.
 *
 * Envia só os produtos ainda não reportados (infinite scroll, troca de produto na vitrine),
 * mantendo o `index` absoluto da posição no array.
 */
export function useViewItemList(
	ref: RefObject<Element | null>,
	{ products, listId, listName, categories, listingKey, isLoading = false, threshold = 0.3 }: UseViewItemListOptions,
): void {
	const gridVisibleRef = useRef(false);
	/** Escopo de página em que esta listagem está ativa (ver flush). */
	const scopeRef = useRef<number | null>(null);

	const optionsRef = useRef({ products, listId, listName, categories, isLoading, listingKey });
	optionsRef.current = { products, listId, listName, categories, isLoading, listingKey };

	useEffect(() => {
		gridVisibleRef.current = false;
		scopeRef.current = getPageScope();
	}, [listingKey]);

	const flushNewProducts = useCallback(() => {
		const {
			products: currentProducts,
			listId: id,
			listName: name,
			categories: cats,
			isLoading: loading,
			listingKey: key,
		} = optionsRef.current;

		if (loading || currentProducts.length === 0 || (!id && !name)) return;

		// Ao navegar, o pushState troca o escopo antes de a página antiga desmontar — sem este
		// guard a vitrine que está saindo reenviaria a lista atribuída à página nova. Uma listagem
		// que continua montada numa página nova (PLP → PLP) muda o `listingKey` e reabre o escopo.
		const scope = getPageScope();
		if (scopeRef.current === null) scopeRef.current = scope;
		if (scope !== scopeRef.current) return;

		const sent = sentIdsFor(`${id}|${key}`);
		const batch: Product[] = [];
		const indexes: number[] = [];

		currentProducts.forEach((product, index) => {
			if (sent.has(product.id)) return;
			sent.add(product.id);
			batch.push(product);
			indexes.push(index);
		});

		sendViewItemListEvent({ products: batch, listId: id, listName: name, categories: cats, indexes });
	}, []);

	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === 'undefined') return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				gridVisibleRef.current = true;
				flushNewProducts();
			},
			{ threshold, rootMargin: '0px 0px -10% 0px' },
		);

		observer.observe(el);
		return () => observer.disconnect();
		// products.length: o ref da galeria só monta após o 1º lote — sem isso o observer nunca liga.
	}, [ref, listingKey, threshold, flushNewProducts, products.length]);

	useEffect(() => {
		if (!gridVisibleRef.current) return;
		flushNewProducts();
	}, [products, isLoading, listId, listName, categories, flushNewProducts]);

	// Produtos chegam após o observer já ter marcado a vitrine visível (ex.: skeleton → grid).
	useEffect(() => {
		if (isLoading || products.length === 0) return;

		const el = ref.current;
		if (!el || typeof window === 'undefined') return;

		const rect = el.getBoundingClientRect();
		const inViewport = rect.top < window.innerHeight && rect.bottom > 0 && rect.height > 0;
		if (!inViewport) return;

		gridVisibleRef.current = true;
		flushNewProducts();
	}, [isLoading, products.length, listingKey, flushNewProducts, ref]);
}
