import { ComponentPropsWithoutRef, forwardRef } from 'react';
import dynamic from 'next/dynamic';

import { parseContentLight } from './rich-text-content';

/**
 * `marked` + `draftjs-to-html` somam ~42 KB gz. Como o Footer usa RichText e é renderizado em toda
 * página, elas entravam no bundle inicial e disputavam banda com a imagem do LCP. Aqui elas ficam
 * atrás de um `next/dynamic`: conteúdo que já chega em HTML (o caso da home) é resolvido por regex,
 * sem baixar nada. `ssr: true` mantém o HTML no servidor e o Next carrega o chunk antes de hidratar,
 * então não há divergência de hidratação nas páginas que realmente usam Markdown/Draft.js.
 */
const RichTextHeavy = dynamic(() => import(/* webpackChunkName: "RichTextHeavy" */ './RichTextHeavy'));

export interface RichTextProps extends ComponentPropsWithoutRef<'div'> {
	/** HTML, Markdown ou JSON string no formato Raw Content State do Draft.js (`{ "blocks": [...], "entityMap": {} }`) */
	content: string;
}

export const RichText = forwardRef<HTMLDivElement, RichTextProps>(({ content, ...htmlAttributes }, ref) => {
	const html = parseContentLight(content);

	if (html === null) {
		return <RichTextHeavy content={content} forwardedRef={ref} {...htmlAttributes} />;
	}

	return (
		<div
			ref={ref}
			{...htmlAttributes}
			{...(html ? { dangerouslySetInnerHTML: { __html: html } } : {})}
			data-rich-text
		/>
	);
});
