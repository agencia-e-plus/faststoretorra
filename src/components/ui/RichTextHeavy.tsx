import { ComponentPropsWithoutRef, ForwardedRef, useMemo } from 'react';
import draftToHtml from 'draftjs-to-html';
import { marked } from 'marked';

import { finalizeHtml, isHtml, parseDraftBlocksAsHtml } from './rich-text-content';

/**
 * Caminho pesado do rich text: Markdown e Draft.js.
 *
 * Só este módulo importa `marked` e `draftjs-to-html`. Ele é carregado por `next/dynamic` a partir
 * do `RichText`, então páginas cujo conteúdo já vem em HTML (o caso da home) nunca baixam as libs.
 */

type RawDraftContentState = Parameters<typeof draftToHtml>[0];

export interface RichTextHeavyProps extends ComponentPropsWithoutRef<'div'> {
	content: string;
	forwardedRef?: ForwardedRef<HTMLDivElement>;
}

function parseDraftContent(trimmedContent: string): string | null {
	const blocksHtml = parseDraftBlocksAsHtml(trimmedContent);
	if (blocksHtml !== null) return blocksHtml;

	try {
		const parsedContent = JSON.parse(trimmedContent) as RawDraftContentState;
		if (!parsedContent || typeof parsedContent !== 'object') return null;
		if (!Array.isArray(parsedContent.blocks)) return null;

		return draftToHtml(parsedContent);
	} catch {
		return null;
	}
}

function parseContent(content: string): string {
	if (!content) return '';

	const trimmedContent = content.trim();

	if (trimmedContent.startsWith('{')) {
		const draftHtml = parseDraftContent(trimmedContent);
		if (draftHtml !== null) return finalizeHtml(draftHtml);
	}

	if (isHtml(trimmedContent)) return finalizeHtml(trimmedContent);

	return finalizeHtml(marked.parse(trimmedContent, { async: false }));
}

export default function RichTextHeavy({ content, forwardedRef, ...htmlAttributes }: RichTextHeavyProps) {
	const html = useMemo(() => parseContent(content), [content]);

	return (
		<div
			ref={forwardedRef}
			{...htmlAttributes}
			{...(html ? { dangerouslySetInnerHTML: { __html: html } } : {})}
			data-rich-text
		/>
	);
}
