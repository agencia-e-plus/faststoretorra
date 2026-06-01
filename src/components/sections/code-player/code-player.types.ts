import type { Matchable } from '../../../sdk/matcher';

/** Tipos suportados em runtime. TS e SASS/SCSS devem ser colados já compilados. */
export type CodePlayerSnippetType = 'css' | 'js';

export interface CodePlayerItem extends Matchable {
	/** Rótulo interno no CMS. */
	name: string;
	/** Id do elemento `<style>` ou `<script>` no DOM. Se vazio, deriva do nome. */
	htmlId?: string;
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
