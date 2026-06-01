import type { CodePlayerProps } from './code-player.types';
import { useCodePlayerInjection } from './useCodePlayerInjection';

export type { CodePlayerItem, CodePlayerProps, CodePlayerSnippetType } from './code-player.types';
export { CodePlayerSchema } from './code-player-schemas';

/**
 * Seção invisível que injeta CSS/JS conforme matchers (equivalente ao InsertCode da Deco).
 * Scripts externos com URL/delay ficam fora do escopo — use snippets JS com src dinâmico se necessário.
 */
export const CodePlayer = ({ items }: CodePlayerProps) => {
	useCodePlayerInjection(items);
	return null;
};
