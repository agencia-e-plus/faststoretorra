import type { Matchable } from '../../../sdk/matcher';

/** Tipos suportados em runtime. TS e SASS/SCSS devem ser colados já compilados. */
export type CodePlayerSnippetType = 'css' | 'js';

export interface CodePlayerItem extends Matchable {
	/** Identificador único para o snippet (usado no id do elemento no DOM). */
	name: string;
	type: CodePlayerSnippetType;
	content: string;
	active?: boolean;
	/**
	 * Atraso antes de injetar JS (ms). Ignorado para CSS.
	 * Útil para scripts de terceiros que não devem bloquear o carregamento inicial.
	 */
	delay?: number;
}

export interface CodePlayerProps {
	items?: CodePlayerItem[];
}
