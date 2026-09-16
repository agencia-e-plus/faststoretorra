import { useCallback, useEffect, useRef, type RefObject } from 'react';

import type { Product } from '../vtex/product';
import { sendViewItemListEvent } from './index';

export interface UseViewItemListOptions {
	products: Product[];
	listId: string;
	listName: string;
	categories: string[];
	/** Muda quando filtros, ordenação ou URL da listagem mudam — reinicia o envio. */
	listingKey: string;
	isLoading?: boolean;
	threshold?: number;
}

/**
 * Dispara `view_item_list` quando a vitrine entra no viewport (uma vez por lote de
 * produtos), em vez de `onLoad` no container — que no React repete a cada imagem
 * carregada e reenvia a listagem inteira.
 *
 * No infinite scroll, envia só os produtos novos desde o último push, mantendo `index`
 * contínuo no GA4.
 */
export function useViewItemList(
	ref: RefObject<Element | null>,
	{
		products,
		listId,
		listName,
		categories,
		listingKey,
		isLoading = false,
		threshold = 0.3,
	}: UseViewItemListOptions,
): void {
	const sentCountRef = useRef(0);
	const gridVisibleRef = useRef(false);

	const optionsRef = useRef({ products, listId, listName, categories, isLoading });
	optionsRef.current = { products, listId, listName, categories, isLoading };

	useEffect(() => {
		sentCountRef.current = 0;
		gridVisibleRef.current = false;
	}, [listingKey]);

	const flushNewProducts = useCallback(() => {
		const { products: currentProducts, listId: id, listName: name, categories: cats, isLoading: loading } =
			optionsRef.current;

		if (loading || currentProducts.length === 0) return;

		const start = sentCountRef.current;
		if (start >= currentProducts.length) return;

		const batch = currentProducts.slice(start);
		sendViewItemListEvent({
			products: batch,
			listId: id,
			listName: name,
			categories: cats,
			startIndex: start,
		});
		sentCountRef.current = currentProducts.length;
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
		const inViewport = rect.top < window.innerHeight && rect.bottom > 0;
		if (!inViewport) return;

		gridVisibleRef.current = true;
		flushNewProducts();
	}, [isLoading, products.length, listingKey, flushNewProducts, ref]);
}
