/**
 * Top Filters — destaca um atributo/facet já existente na navegação (sidebar)
 * no topo da PLP/busca/coleção. Não cria uma lógica de filtro paralela: lê o
 * mesmo `availableFacets`/`selectedFacets` e chama o mesmo `toggleFacet` do
 * `SearchResultContext` usado pela sidebar (`DesktopFacets`).
 */
import type { Matchable } from '../../../../sdk/matcher';

export type TopFiltersLayout = 'pills' | 'cards' | 'horizontal-nav';

export interface TopFiltersValueOverride {
	/** Valor do facet (ex.: "M", "Preto") exatamente como retornado pela busca. */
	value?: string;
	/** Imagem opcional — usada no layout Cards quando configurada. */
	image?: string;
}

export interface TopFiltersTitleConfig {
	enabled?: boolean;
	text?: string;
	align?: 'left' | 'center' | 'right';
	color?: string;
	/** Chave de escala tipográfica já usada no Design System (ex.: text-lg, text-xl, text-2xl). */
	size?: string;
}

export interface TopFiltersTheme {
	backgroundColor?: string;
	textColor?: string;
	itemBackgroundColor?: string;
	itemTextColor?: string;
	hoverBackgroundColor?: string;
	hoverTextColor?: string;
	selectedBackgroundColor?: string;
	selectedTextColor?: string;
	borderColor?: string;
	borderRadius?: string;
	itemGap?: string;
	paddingTop?: string;
	paddingBottom?: string;
}

/** Uma configuração de Top Filters — paridade com `Filtro`/`RegraPorURL` (filterSetup) e `TituloSEOPLP`. */
export interface TopFiltersConfig extends Matchable {
	/** Identificador apenas para organização no CMS (não afeta a lógica). */
	id?: string;
	/**
	 * Label do facet a destacar — deve coincidir com o label retornado pela busca
	 * (ex.: Tamanho, Cor, Marca, Categoria, Gênero). Mesma fonte usada pela sidebar.
	 */
	facetLabel?: string;
	layout?: TopFiltersLayout;
	title?: TopFiltersTitleConfig;
	theme?: TopFiltersTheme;
	valueOverrides?: TopFiltersValueOverride[];
	/** Alinhamento desktop quando há espaço para todas as opções. */
	desktopAlign?: 'left' | 'center';
}
