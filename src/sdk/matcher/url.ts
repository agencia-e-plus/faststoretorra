import { Matcher } from '.';

export interface UrlMatcherProps {
	matcherType: 'url';
	urlRegex?: string;
}

/**
 * Padrões cadastrados como caminho (`/feminino$`) são ancorados no início do path. Sem isso,
 * `/feminino$` também casava com `/moda-intima/feminino`. Padrões que não começam com `/`
 * (ex.: `.*feminino`) ou que já têm `^` seguem como estão.
 */
export const urlMatcher: Matcher<UrlMatcherProps> = ({ urlRegex }, context) => {
	if (!urlRegex) return true;

	const pattern = urlRegex.trim();
	const anchored = pattern.startsWith('/') ? `^${pattern}` : pattern;

	try {
		return new RegExp(anchored).test(context.currentUrl);
	} catch {
		return false;
	}
};
