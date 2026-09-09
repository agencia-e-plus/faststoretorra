/**
 * Normalizes HTML pasted into CMS rich-text fields (TinyMCE, old Deco layout, social embeds).
 * Presentation leftovers (`class`, `style`, `data-mce-*`) and empty layout wrappers must not
 * drive storefront spacing — the section styles already own that.
 */

const EDITOR_ONLY_TAG = /<(?:br|span|p)\b[^>]*\bdata-mce-bogus\b[^>]*\/?>/gi;
const PRESENTATION_ATTR = /\s(?:class|style|id|role|dir)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const EDITOR_DATA_ATTR = /\sdata-(?:mce|pm)-[\w-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const LAYOUT_WRAPPER = /<\/?(?:div|span)\b[^>]*>/gi;
const EMPTY_TAG = /<([a-z][\w-]*)\b[^>]*>\s*(?:<br\s*\/?>|&nbsp;|&#160;|\u00a0)?\s*<\/\1>/gi;
const EDGE_BREAKS = /^(?:\s|<br\s*\/?>)+|(?:\s|<br\s*\/?>)+$/gi;

export function sanitizeCmsRichText(html: string): string {
	if (!html) return '';

	let result = html.replace(EDITOR_ONLY_TAG, '');
	result = result.replace(PRESENTATION_ATTR, '');
	result = result.replace(EDITOR_DATA_ATTR, '');
	result = result.replace(LAYOUT_WRAPPER, '');

	let previous = '';
	while (previous !== result) {
		previous = result;
		result = result.replace(EMPTY_TAG, '');
	}

	return result.replace(EDGE_BREAKS, '').trim();
}

export function cmsRichTextPlainLength(html: string): number {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;|&#160;/gi, ' ')
		.trim().length;
}
