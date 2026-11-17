import { useEffect } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { deferUntilInteraction, THIRD_PARTY_FALLBACK_DELAY_MS } from '../../../sdk/deferUntilInteraction';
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

const injectJs = (elementId: string, item: CodePlayerItem) => {
	if (isAlreadyInjected(elementId)) {
		return;
	}

	const src = resolveSrc(item);
	const content = resolveContent(item);

	const script = document.createElement('script');
	script.id = elementId;

	if (src) {
		script.src = src;
		script.async = true;
	} else if (content) {
		script.text = content;
	} else {
		return;
	}

	document.body.appendChild(script);
	markInjected(elementId);
};

/**
 * Injeta no DOM os snippets que passam nos matchers.
 * Cada item é aplicado no máximo uma vez por carregamento de página.
 */
export const useCodePlayerInjection = (items: CodePlayerItem[] | undefined) => {
	const matched = useMatching(items);

	useEffect(() => {
		const pendingCancels: Array<() => void> = [];

		matched.filter(isActiveSnippet).forEach((item, index) => {
			const elementId = toElementId(item, index);

			if (item.type === 'css') {
				injectCss(elementId, item);
				return;
			}

			if (item.type === 'js') {
				const delay = item.delay ?? 0;

				if (delay > 0) {
					if (isAlreadyInjected(elementId)) {
						return;
					}

					// Scripts com atraso esperam a 1ª interação (ou o maior entre o atraso e o fallback).
					pendingCancels.push(
						deferUntilInteraction(
							() => injectJs(elementId, item),
							Math.max(delay, THIRD_PARTY_FALLBACK_DELAY_MS),
						),
					);
				} else {
					injectJs(elementId, item);
				}
			}
		});

		return () => {
			pendingCancels.forEach((cancel) => cancel());
		};
	}, [matched]);
};
