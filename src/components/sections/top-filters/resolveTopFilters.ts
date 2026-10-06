import type { Facet, SelectedFacet } from '../../../hooks/usePLPContext';
import { matchesMatcherConfig, type Matchable, type MatcherContext } from '../../../sdk/matcher';
import { facetSectionTitle, isHiddenStorefrontFacet } from '../search-result/filterSetup';

export type TopFiltersLayout = 'pills' | 'cards' | 'navigation';
export type TopFiltersPageType = 'all' | 'department' | 'category' | 'collection' | 'search' | 'landing';
export type ResolvedPageType = Exclude<TopFiltersPageType, 'all'>;

export interface TopFiltersValueImage {
	/** Valor/rótulo da faceta (ex.: `Feminino`). */
	value?: string;
	image?: string;
	alt?: string;
}

export interface TopFiltersColors {
	background?: string;
	text?: string;
	item?: string;
	itemText?: string;
	hover?: string;
	hoverText?: string;
	selected?: string;
	selectedText?: string;
	border?: string;
}

export interface TopFiltersTitle {
	show?: boolean;
	text?: string;
	align?: 'left' | 'center';
	size?: 'small' | 'medium' | 'large';
	color?: string;
}

export interface TopFiltersConfig extends Matchable {
	/** Rótulo interno no CMS. */
	label?: string;
	pageType?: TopFiltersPageType;
	/** Nome da faceta da sidebar (ex.: `Tamanho`, `Cor`, `Marca`). */
	filter?: string;
	layout?: TopFiltersLayout;
	align?: 'left' | 'center';
	maxItems?: number;
	hiddenValues?: string[];
	images?: TopFiltersValueImage[];
	title?: TopFiltersTitle;
	colors?: TopFiltersColors;
	borderRadius?: string;
	gap?: string;
	paddingTop?: string;
	paddingBottom?: string;
	disabled?: boolean;
}

type BooleanFacet = Extract<Facet, { __typename: 'StoreFacetBoolean' }>;

export interface TopFilterOption {
	key: string;
	value: string;
	label: string;
	quantity: number;
	selected: boolean;
	image?: TopFiltersValueImage;
}

export const normalizeName = (value?: string | null) =>
	(value ?? '')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.trim()
		.toLowerCase();

const hasUrlMatchers = (config: TopFiltersConfig) => Boolean(config.matcherConfig?.matchers?.length);

/**
 * Escolhe a configuração da página: as específicas (com matcher de URL e/ou tipo de página)
 * têm prioridade sobre a global; em empate vale a primeira da lista.
 */
export function resolveTopFiltersConfig(
	configs: TopFiltersConfig[] | undefined,
	pageType: ResolvedPageType,
	context: MatcherContext,
): TopFiltersConfig | undefined {
	let best: TopFiltersConfig | undefined;
	let bestScore = -1;

	for (const config of configs ?? []) {
		if (config.disabled || !config.filter?.trim()) continue;

		const configPageType = config.pageType ?? 'all';
		if (configPageType !== 'all' && configPageType !== pageType) continue;
		if (hasUrlMatchers(config) && !matchesMatcherConfig(config.matcherConfig, context)) continue;

		const score = (hasUrlMatchers(config) ? 2 : 0) + (configPageType !== 'all' ? 1 : 0);
		if (score > bestScore) {
			best = config;
			bestScore = score;
		}
	}

	return best;
}

/** Mesma faceta da sidebar, casada por rótulo (como aparece na lateral) ou chave. */
export function findTopFilterFacet(facets: Facet[], filter: string): BooleanFacet | undefined {
	const wanted = normalizeName(filter);

	return facets.find(
		(facet): facet is BooleanFacet =>
			facet.__typename === 'StoreFacetBoolean' &&
			!isHiddenStorefrontFacet(facet) &&
			[facet.label, facetSectionTitle(facet.label), facet.key].some((name) => normalizeName(name) === wanted),
	);
}

/**
 * Valores exibidos: só os que têm produtos no contexto atual (mesma regra da sidebar), mais
 * os já selecionados — para que possam ser desmarcados.
 */
export function buildTopFilterOptions(
	facet: BooleanFacet,
	selectedFacets: SelectedFacet[],
	config: TopFiltersConfig,
): TopFilterOption[] {
	const hidden = new Set((config.hiddenValues ?? []).map(normalizeName));
	const images = new Map((config.images ?? []).map((image) => [normalizeName(image.value), image]));

	const options: TopFilterOption[] = facet.values
		.map((value: BooleanFacet['values'][number]) => ({
			key: facet.key,
			value: value.value,
			label: value.label,
			quantity: value.quantity ?? 0,
			// Fonte da verdade = estado do SDK (o mesmo da sidebar): reflete na hora um
			// filtro marcado/desmarcado na lateral, sem esperar o refetch das facetas.
			selected: selectedFacets.some((sf) => sf.key === facet.key && sf.value === value.value),
			image: images.get(normalizeName(value.label)) ?? images.get(normalizeName(value.value)),
		}))
		.filter((option: TopFilterOption) => option.selected || option.quantity > 0)
		.filter(
			(option: TopFilterOption) =>
				!hidden.has(normalizeName(option.label)) && !hidden.has(normalizeName(option.value)),
		);

	const max = config.maxItems && config.maxItems > 0 ? config.maxItems : undefined;
	if (!max || options.length <= max) return options;

	// Corta o excedente sem nunca esconder um valor aplicado.
	const visible = options.slice(0, max);
	const selectedOutside = options.slice(max).filter((option: TopFilterOption) => option.selected);
	return [...visible, ...selectedOutside];
}
