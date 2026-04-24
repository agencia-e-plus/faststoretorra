import { HTMLAttributes } from 'react';

export interface HTMLRenderProps extends HTMLAttributes<HTMLDivElement> {
	html: string;
}

export const HtmlRender = (props: HTMLRenderProps) => {
	const { html, ...htmlAttributes } = props;
	if (!html) return null;

	return <div {...htmlAttributes} dangerouslySetInnerHTML={{ __html: html }} />;
};
