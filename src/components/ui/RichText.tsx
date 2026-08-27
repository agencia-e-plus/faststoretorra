import { ComponentPropsWithoutRef, forwardRef, useMemo } from 'react';
import draftToHtml from 'draftjs-to-html';
import { marked } from 'marked';

type RawDraftContentState = Parameters<typeof draftToHtml>[0];

export interface RichTextProps extends ComponentPropsWithoutRef<'div'> {
	/** HTML, Markdown ou JSON string no formato Raw Content State do Draft.js (`{ "blocks": [...], "entityMap": {} }`) */
	content: string;
}

const HTML_TAG_PATTERN = /<\/?[a-z][\s\S]*?>/i;

/**
 * Conteúdo migrado do CMS ainda carrega URLs do loader de imagem do deco
 * (`/live/invoke/website/loaders/image.ts?src=...`). Esse endpoint não existe
 * nesta storefront e responde 404, quebrando as imagens do rich text.
 */
const DECO_IMAGE_LOADER_PATTERN = /^(?:https?:\/\/[^/]+)?\/live\/invoke\/[^?]*\?/i;
const IMG_TAG_PATTERN = /<img\b[^>]*>/gi;
const SRCSET_ATTR_PATTERN = /\ssrcset\s*=\s*"([^"]*)"/gi;
const SIZES_ATTR_PATTERN = /\ssizes\s*=\s*"[^"]*"/gi;
const SRC_ATTR_PATTERN = /(\ssrc\s*=\s*")([^"]*)(")/gi;

function isDecoLoaderUrl(url: string): boolean {
	return DECO_IMAGE_LOADER_PATTERN.test(url);
}

/** Extrai a URL absoluta do asset do parâmetro `src` do loader do deco. */
function resolveDecoLoaderUrl(url: string): string | null {
	const query = url.slice(url.indexOf('?') + 1).replace(/&amp;/g, '&');
	const assetUrl = new URLSearchParams(query).get('src');

	return assetUrl && /^https?:\/\//i.test(assetUrl) ? assetUrl : null;
}

function sanitizeImgTag(tag: string): string {
	let hasSrcset = true;

	const withSrcset = tag.replace(SRCSET_ATTR_PATTERN, (_attribute, value: string) => {
		const candidates = value
			.split(',')
			.map((candidate) => candidate.trim())
			.filter((candidate) => candidate && !isDecoLoaderUrl(candidate.split(/\s+/)[0]));

		hasSrcset = candidates.length > 0;

		// Sem candidatos válidos, o browser passa a usar o `src` (asset já servido pelo CDN).
		return hasSrcset ? ` srcset="${candidates.join(', ')}"` : '';
	});

	const withoutOrphanSizes = hasSrcset ? withSrcset : withSrcset.replace(SIZES_ATTR_PATTERN, '');

	return withoutOrphanSizes.replace(SRC_ATTR_PATTERN, (attribute, prefix: string, value: string, suffix: string) =>
		isDecoLoaderUrl(value) ? `${prefix}${resolveDecoLoaderUrl(value) ?? value}${suffix}` : attribute,
	);
}

function sanitizeDecoLoaderUrls(html: string): string {
	if (!html.includes('/live/invoke/')) return html;

	return html.replace(IMG_TAG_PATTERN, sanitizeImgTag);
}

function isHtml(content: string): boolean {
	return HTML_TAG_PATTERN.test(content);
}

const NAMED_ENTITIES: Record<string, string> = {
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&#039;': "'",
	'&nbsp;': ' ',
	'&amp;': '&',
};

function decodeEntities(text: string): string {
	return text.replace(/&(?:lt|gt|quot|amp|nbsp|#0?39);/g, (entity) => NAMED_ENTITIES[entity] ?? entity);
}

/**
 * Embeds de HTML cru autorados no CMS chegam escapados dentro de `<pre>`
 * (ex.: botões de CTA como `<pre><code>&lt;div&gt;...&lt;/div&gt;</code></pre>`).
 * Sem decodificar, o `<pre>` renderiza o código-fonte como texto. Espelha o
 * comportamento do `RenderHTML` do projeto de origem (deco/Fresh).
 */
function decodePreBlocks(html: string): string {
	if (!html.includes('<pre')) return html;
	return html.replace(
		/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi,
		(_match, inner: string) => `<pre>${decodeEntities(inner)}</pre>`,
	);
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
		if (draftHtml !== null) return decodePreBlocks(sanitizeDecoLoaderUrls(draftHtml));
	}

	if (isHtml(trimmedContent)) return decodePreBlocks(sanitizeDecoLoaderUrls(trimmedContent));

	return decodePreBlocks(sanitizeDecoLoaderUrls(marked.parse(trimmedContent, { async: false })));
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
