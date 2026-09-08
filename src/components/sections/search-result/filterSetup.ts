import { useEffect, useState } from 'react';
import type { Facet } from '../../../hooks/usePLPContext';
import type { Matchable, MatcherConfig, MatcherContext } from '../../../sdk/matcher';
import { categoryMatcher } from '../../../sdk/matcher/category';
import { clusterMatcher } from '../../../sdk/matcher/cluster';
import { dateMatcher } from '../../../sdk/matcher/date';
import { productMatcher } from '../../../sdk/matcher/product';
import { urlMatcher } from '../../../sdk/matcher/url';

export interface FilterSetupConfig extends Matchable {
	startOpen?: boolean;
	hide?: boolean;
}

export interface FilterSetup {
	label?: string;
	configs?: FilterSetupConfig[];
}

export interface FilterSetupState {
	hide: boolean;
	startOpen: boolean;
}

export const FACET_SECTION_TITLE_MAP: Record<string, string> = {
	Departments: 'Departamento',
	Departamento: 'Departamento',
	Brands: 'Marcas',
	PriceRanges: 'Faixas de preço',
};

export function facetSectionTitle(label: string): string {
	return FACET_SECTION_TITLE_MAP[label] ?? label;
}

/** Facets técnicos de coleção — não devem aparecer na sidebar para o usuário final. */
const HIDDEN_STOREFRONT_FACET_KEYS = new Set(['productclusternames', 'productclusterids']);

export function isHiddenStorefrontFacet(facet: { key?: string; label?: string }): boolean {
	const key = facet.key?.toLowerCase();
	const label = facet.label?.toLowerCase();

	return Boolean(
		(key && HIDDEN_STOREFRONT_FACET_KEYS.has(key)) || (label && HIDDEN_STOREFRONT_FACET_KEYS.has(label)),
	);
}

export function findFilterSetupEntry(
	filterSetup: FilterSetup[] | undefined,
	facetLabel: string,
): FilterSetup | undefined {
	if (!filterSetup?.length) return undefined;

	const title = facetSectionTitle(facetLabel);

	return filterSetup.find((item) => item.label === facetLabel || item.label === title);
}

function isDefaultFilterSetupConfig(config: FilterSetupConfig): boolean {
	return !config.matcherConfig?.matchers?.length;
}

function matchesMatcherConfig(matcherConfig: MatcherConfig | undefined, context: MatcherContext): boolean {
	if (!matcherConfig?.matchers?.length) return false;

	return matcherConfig.matchers.every((matcher) => {
		if (matcher.matcherType === 'date') return dateMatcher(matcher, context);
		if (matcher.matcherType === 'url') return urlMatcher(matcher, context);
		if (matcher.matcherType === 'product') return productMatcher(matcher, context);
		if (matcher.matcherType === 'cluster') return clusterMatcher(matcher, context);
		if (matcher.matcherType === 'category') return categoryMatcher(matcher, context);
		return true;
	});
}

/** Paridade com `shouldProcessFilter` em `lojastorra-2/components/search/Filters.tsx`. */
export function resolveFilterSetupState(
	filterSetup: FilterSetup[] | undefined,
	facetLabel: string,
	currentPath: string | null,
	options?: { hasSelectedValues?: boolean },
): FilterSetupState {
	const fallback: FilterSetupState = { hide: false, startOpen: false };
	const hasSelectedValues = options?.hasSelectedValues ?? false;

	if (!filterSetup?.length) {
		return hasSelectedValues ? { hide: false, startOpen: true } : fallback;
	}

	const entry = findFilterSetupEntry(filterSetup, facetLabel);
	if (!entry?.configs?.length) {
		return hasSelectedValues ? { hide: false, startOpen: true } : fallback;
	}

	if (!currentPath) {
		return hasSelectedValues ? { hide: false, startOpen: true } : { hide: true, startOpen: false };
	}

	const context: MatcherContext = { currentUrl: currentPath, isMobile: false };
	const defaultConfig = entry.configs.find(isDefaultFilterSetupConfig);
	const matchedConfig = entry.configs.find(
		(config) => !isDefaultFilterSetupConfig(config) && matchesMatcherConfig(config.matcherConfig, context),
	);
	const activeConfig = matchedConfig ?? defaultConfig;

	const hide = activeConfig?.hide === true;
	const startOpen = activeConfig?.startOpen === true || hasSelectedValues;

	return { hide, startOpen };
}

export function sortFacetsByFilterSetup(facets: Facet[], filterSetup: FilterSetup[] | undefined): Facet[] {
	if (!filterSetup?.length) return facets;

	const priority = new Map<string, number>();
	filterSetup.forEach((item, index) => {
		if (item.label) priority.set(item.label, index + 1);
	});

	const defaultPriority = filterSetup.length + 1;

	return [...facets].sort((a, b) => {
		const priorityA = priority.get(a.label) ?? priority.get(facetSectionTitle(a.label)) ?? defaultPriority;
		const priorityB = priority.get(b.label) ?? priority.get(facetSectionTitle(b.label)) ?? defaultPriority;

		return priorityA - priorityB;
	});
}

type FacetBooleanValue = {
	value: string;
	selected?: boolean;
};

/** Mantém a ordem relativa original, mas coloca valores selecionados no topo. */
export function sortFacetValuesBySelected<T extends FacetBooleanValue>(
	values: readonly T[],
	selectedValues: ReadonlySet<string>,
): T[] {
	return [...values].sort((a, b) => {
		const aSelected = selectedValues.has(a.value) || a.selected;
		const bSelected = selectedValues.has(b.value) || b.selected;

		if (aSelected === bSelected) return 0;

		return aSelected ? -1 : 1;
	});
}

export function useClientPathname(): string | null {
	const [pathname, setPathname] = useState<string | null>(() =>
		typeof window === 'undefined' ? null : window.location.pathname,
	);

	useEffect(() => {
		const read = () => setPathname(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return pathname;
}
