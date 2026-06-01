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

const isActiveSnippet = (item: CodePlayerItem) => item.active !== false && Boolean(item.content?.trim());

/**
 * Injeta no DOM os snippets que passam nos matchers.
 * CSS vai para <head>; JS para <body> (com delay opcional).
 */
export const useCodePlayerInjection = (items: CodePlayerItem[] | undefined) => {
	const matched = useMatching(items);

	useEffect(() => {
		const active = matched.filter(isActiveSnippet);
		const cleanups: Array<() => void> = [];

		active.forEach((item, index) => {
			const elementId = toElementId(item, index);

			if (item.type === 'css') {
				const style = document.createElement('style');
				style.id = elementId;
				style.textContent = item.content;
				document.head.appendChild(style);
				cleanups.push(() => style.remove());
				return;
			}

			if (item.type === 'js') {
				const inject = () => {
					const script = document.createElement('script');
					script.id = elementId;
					script.text = item.content;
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
