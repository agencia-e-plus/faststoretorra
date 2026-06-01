import { useEffect } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import type { CodePlayerItem } from './code-player.types';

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
	return `code-player-${slug || index}`;
};

const resolveSrc = (item: CodePlayerItem) => item.src?.trim() || undefined;

const resolveContent = (item: CodePlayerItem) => item.content?.trim() || undefined;

const hasSnippetSource = (item: CodePlayerItem) => Boolean(resolveSrc(item) || resolveContent(item));

const isActiveSnippet = (item: CodePlayerItem) => item.active !== false && hasSnippetSource(item);

/**
 * Injeta no DOM os snippets que passam nos matchers.
 * Com `src`: <link rel="stylesheet"> (CSS) ou <script src async> (JS).
 * Sem `src`: <style> ou <script> inline via `content`.
 */
export const useCodePlayerInjection = (items: CodePlayerItem[] | undefined) => {
	const matched = useMatching(items);

	useEffect(() => {
		const active = matched.filter(isActiveSnippet);
		const cleanups: Array<() => void> = [];

		active.forEach((item, index) => {
			const elementId = toElementId(item, index);
			const src = resolveSrc(item);
			const content = resolveContent(item);

			if (item.type === 'css') {
				if (src) {
					const link = document.createElement('link');
					link.id = elementId;
					link.rel = 'stylesheet';
					link.href = src;
					document.head.appendChild(link);
					cleanups.push(() => link.remove());
				} else if (content) {
					const style = document.createElement('style');
					style.id = elementId;
					style.textContent = content;
					document.head.appendChild(style);
					cleanups.push(() => style.remove());
				}
				return;
			}

			if (item.type === 'js') {
				const inject = () => {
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
					cleanups.push(() => script.remove());
				};

				const delay = item.delay ?? 0;
				if (delay > 0) {
					const timeoutId = window.setTimeout(inject, delay);
					cleanups.push(() => window.clearTimeout(timeoutId));
				} else {
					inject();
				}
			}
		});

		return () => {
			cleanups.forEach((fn) => fn());
		};
	}, [matched]);
};
