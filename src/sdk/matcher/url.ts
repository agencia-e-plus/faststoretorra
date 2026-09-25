import { Matcher } from '.';

export interface UrlMatcherProps {
	matcherType: 'url';
	urlRegex?: string;
}

/**
 * Normaliza o padrão de URL para paridade com o CanonicalMatcher da Deco
 * (`site/matchers/canonical.ts`): o pathname precisa casar por completo.
 *
 * No CMS os editores costumam cadastrar `/infantil$` ou `/infantil` esperando
 * **só** a PLP `/infantil`. Sem a âncora `^`, `RegExp('/infantil$').test('/casa/infantil')`
 * é true — e mosaicos/carrosséis da moda infantil vazam em `/casa/infantil`.
 *
 * - Sem `^` no início → prefixa `^` e, se ainda não terminar em `$`, sufixa `$`.
 * - Já começa com `^` → regex livre (ex.: `^/casa` para prefixo / matchAll Deco).
 */
export function normalizeUrlPattern(urlRegex: string): string {
	if (urlRegex.startsWith('^')) return urlRegex;
	return urlRegex.endsWith('$') ? `^${urlRegex}` : `^${urlRegex}$`;
}

export function testUrlPattern(urlRegex: string, currentUrl: string): boolean {
	try {
		return new RegExp(normalizeUrlPattern(urlRegex)).test(currentUrl);
	} catch {
		return false;
	}
}

export const urlMatcher: Matcher<UrlMatcherProps> = ({ urlRegex }, context) => {
	if (!urlRegex) return true;

	return testUrlPattern(urlRegex, context.currentUrl);
};
