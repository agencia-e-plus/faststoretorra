import { ComponentPropsWithoutRef, forwardRef, useMemo } from 'react';
import draftToHtml from 'draftjs-to-html';
import { marked } from 'marked';

type RawDraftContentState = Parameters<typeof draftToHtml>[0];

export interface RichTextProps extends ComponentPropsWithoutRef<'div'> {
	/** HTML, Markdown ou JSON string no formato Raw Content State do Draft.js (`{ "blocks": [...], "entityMap": {} }`) */
	content: string;
}

const HTML_TAG_PATTERN = /<\/?[a-z][\s\S]*?>/i;

function isHtml(content: string): boolean {
	return HTML_TAG_PATTERN.test(content);
}

function getDraftBlocksText(blocks: RawDraftContentState['blocks']): string {
	return blocks.map((block) => block.text ?? '').join('');
}

function parseDraftContent(content: string): string | null {
	try {
		const parsedContent = JSON.parse(content.trim()) as RawDraftContentState;
		if (!parsedContent || typeof parsedContent !== 'object') return null;

		const blocks = parsedContent.blocks;
		if (!Array.isArray(blocks)) return null;

		const blocksText = getDraftBlocksText(blocks);
		if (blocksText && isHtml(blocksText)) return blocksText;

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
		if (draftHtml !== null) return draftHtml;
	}

	if (isHtml(trimmedContent)) return trimmedContent;

	return marked.parse(trimmedContent, { async: false });
}

export const RichText = forwardRef<HTMLDivElement, RichTextProps>(({ content, ...htmlAttributes }, ref) => {
	const html = useMemo(() => parseContent(content), [content]);

	return (
		<div
			ref={ref}
			{...htmlAttributes}
			{...(html ? { dangerouslySetInnerHTML: { __html: html } } : {})}
			data-rich-text
		/>
	);
});
