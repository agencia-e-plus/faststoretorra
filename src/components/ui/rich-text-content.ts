/**
 * Helpers de rich text que NÃO dependem de biblioteca.
 *
 * Ficam separados do `RichText` para que o caminho comum — conteúdo do CMS que já chega em HTML —
 * seja resolvido sem carregar `marked` nem `draftjs-to-html`. As duas somam ~42 KB gz e entravam no
 * bundle inicial de toda página (o Footer usa RichText e é eager), disputando banda com a imagem
 * do LCP. A conversão de Markdown / Draft.js vive em `RichTextHeavy`, carregado sob demanda.
 */

export type RawDraftContentState = {
	blocks?: Array<{ text?: string }>;
	entityMap?: unknown;
};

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

export function isHtml(content: string): boolean {
	return HTML_TAG_PATTERN.test(content);
}

const NAMED_ENTITIES: Record<string, string> = {
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&#039;': "'",
	'&nbsp;': ' ',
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

/** Passo final comum aos dois caminhos (leve e pesado). */
export function finalizeHtml(html: string): string {
	return decodePreBlocks(sanitizeDecoLoaderUrls(html));
}

export function getDraftBlocksText(blocks: NonNullable<RawDraftContentState['blocks']>): string {
	return blocks.map((block) => block.text ?? '').join('');
}

/**
 * Draft.js cujo texto dos blocos já é HTML — caso comum do conteúdo migrado. Resolve sem o
 * `draftjs-to-html`. Retorna `null` quando o JSON não é Draft válido OU quando precisa da conversão.
 */
export function parseDraftBlocksAsHtml(trimmedContent: string): string | null {
	try {
		const parsedContent = JSON.parse(trimmedContent) as RawDraftContentState;
		if (!parsedContent || typeof parsedContent !== 'object') return null;

		const blocks = parsedContent.blocks;
		if (!Array.isArray(blocks)) return null;

		const blocksText = getDraftBlocksText(blocks);
		return blocksText && isHtml(blocksText) ? blocksText : null;
	} catch {
		return null;
	}
}

/**
 * Resolve o conteúdo sem nenhuma biblioteca. Retorna `null` quando a conversão exige
 * `marked` / `draftjs-to-html` — nesse caso o chamador delega ao `RichTextHeavy`.
 */
export function parseContentLight(content: string): string | null {
	if (!content) return '';

	const trimmedContent = content.trim();

	if (trimmedContent.startsWith('{')) {
		const blocksHtml = parseDraftBlocksAsHtml(trimmedContent);
		return blocksHtml === null ? null : finalizeHtml(blocksHtml);
	}

	return isHtml(trimmedContent) ? finalizeHtml(trimmedContent) : null;
}
