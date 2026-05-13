/**
 * Tipos alinhados a `filters.mock.json` (facets GraphQL / Intelligent Search).
 * Definidos explicitamente para discriminação por `__typename` (JSON puro infere `string`).
 */
export interface DesktopFiltersBooleanValue {
	label: string;
	quantity: number;
	selected: boolean;
	value: string;
}

export interface DesktopFiltersFacetBoolean {
	__typename: 'StoreFacetBoolean';
	key: string;
	label: string;
	values: DesktopFiltersBooleanValue[];
}

export interface DesktopFiltersFacetRange {
	__typename: 'StoreFacetRange';
	key: string;
	label: string;
	min: {
		absolute: number;
		selected: number;
	};
	max: {
		absolute: number;
		selected: number;
	};
}

export type DesktopFiltersFacet = DesktopFiltersFacetBoolean | DesktopFiltersFacetRange;

export interface DesktopFiltersSelectedItem {
	key: string;
	value: string;
}

/** Props públicas do painel — espelho do objeto raiz do mock (`facets`, `selected`, `expanded`, `title`). */
export interface DesktopProductFiltersProps {
	facets: DesktopFiltersFacet[];
	selected: DesktopFiltersSelectedItem[];
	/**
	 * Com `useFilter` do Fast Store: `Set<number>` (índices do acordeão).
	 * No mock: `{}` — sem `dispatch`, todos os grupos iniciam abertos para preview estático.
	 */
	expanded: Set<number> | Record<string, unknown>;
	title?: string;
	testId?: string;
	/** Reducer do `useFilter` (slot desktop do ProductGallery). */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	dispatch?: any;
}
