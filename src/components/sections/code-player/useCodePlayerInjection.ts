import { useEffect } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import type { CodePlayerItem } from './code-player.types';

/** Itens já injetados ou agendados nesta sessão de página (sobrevive a remounts do React). */
const injectedElementIds = new Set<string>();

const toElementId = (item: CodePlayerItem, index: number) => {
	const fromHtmlId = item.htmlId?.trim();
	if (fromHtmlId) {
		return fromHtmlId;
	}

	const slug = item.name
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9-_]+/g, '-')
		.replace(/^-+|-+$/g, '');
	if (slug) {
		return `code-player-${slug}`;
	}

	const src = resolveSrc(item);
	if (src) {
		return `code-player-src-${encodeURIComponent(src).replace(/%/g, '')}`;
	}

	return `code-player-${index}`;
};

const resolveSrc = (item: CodePlayerItem) => item.src?.trim() || undefined;

const resolveContent = (item: CodePlayerItem) => item.content?.trim() || undefined;

const hasSnippetSource = (item: CodePlayerItem) => Boolean(resolveSrc(item) || resolveContent(item));

const isActiveSnippet = (item: CodePlayerItem) => item.active !== false && hasSnippetSource(item);

const isAlreadyInjected = (elementId: string) =>
	injectedElementIds.has(elementId) || document.getElementById(elementId) !== null;

const markInjected = (elementId: string) => {
	injectedElementIds.add(elementId);
};

const injectCss = (elementId: string, item: CodePlayerItem) => {
	if (isAlreadyInjected(elementId)) {
		return;
	}

	const src = resolveSrc(item);
	const content = resolveContent(item);

	if (src) {
		const link = document.createElement('link');
		link.id = elementId;
		link.rel = 'stylesheet';
		link.href = src;
		document.head.appendChild(link);
		markInjected(elementId);
		return;
	}

	if (content) {
		const style = document.createElement('style');
		style.id = elementId;
		style.textContent = content;
		document.head.appendChild(style);
		markInjected(elementId);
	}
};

export interface CodePlayerScript {
	elementId: string;
	item: CodePlayerItem;
}

export const useCodePlayerInjection = (items: CodePlayerItem[] | undefined): CodePlayerScript[] => {
	const matched = useMatching(items);
	const indexedItems = matched.map((item, index) => ({ item, index }));

	useEffect(() => {
		indexedItems
			.filter(({ item }) => isActiveSnippet(item) && item.type === 'css')
			.forEach(({ item, index }) => {
				const elementId = toElementId(item, index);
				injectCss(elementId, item);
			});
	}, [indexedItems]);

	return indexedItems
		.filter(({ item }) => isActiveSnippet(item) && item.type === 'js')
		.map(({ item, index }) => ({ elementId: toElementId(item, index), item }));
};
