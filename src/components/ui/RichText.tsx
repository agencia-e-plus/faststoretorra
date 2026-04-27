import { HTMLAttributes, useMemo } from 'react';
import draftToHtml from 'draftjs-to-html';

type RawDraftContentState = Parameters<typeof draftToHtml>[0];

export interface RichTextProps extends HTMLAttributes<HTMLDivElement> {
	/** HTML ou JSON string no formato Raw Content State do Draft.js (`{ "blocks": [...], "entityMap": {} }`) */
	content: string;
}

export const RichText = (props: RichTextProps) => {
	const { content, ...htmlAttributes } = props;

	const html = useMemo(() => {
		if (!content) return '';

		try {
			const trimmedContent = content.trim();
			const parsedContent = JSON.parse(trimmedContent) as RawDraftContentState;
			if (!parsedContent || typeof parsedContent !== 'object') return content;

			const blocks = parsedContent.blocks;
			if (!Array.isArray(blocks)) return '';

			return draftToHtml(parsedContent);
		} catch {
			return content;
		}
	}, [content]);

	return <div data-rich-text {...htmlAttributes} {...(html ? { dangerouslySetInnerHTML: { __html: html } } : {})} />;
};
