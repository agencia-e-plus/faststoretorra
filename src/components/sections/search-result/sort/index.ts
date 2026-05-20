export type { SearchSort } from '../../../../hooks/usePLPContext';
import type { SearchSort } from '../../../../hooks/usePLPContext';

export const SORT_OPTIONS: { value: SearchSort; label: string }[] = [
	{ value: 'score_desc', label: 'Relevância' },
	{ value: 'discount_desc', label: 'Melhor desconto' },
	{ value: 'orders_desc', label: 'Mais vendidos' },
	{ value: 'name_asc', label: 'A — Z' },
	{ value: 'name_desc', label: 'Z — A' },
	{ value: 'release_desc', label: 'Data de lançamento' },
	{ value: 'price_asc', label: 'Menor preço' },
	{ value: 'price_desc', label: 'Maior preço' },
];

export function labelForSort(sort: SearchSort): string {
	return SORT_OPTIONS.find((o) => o.value === sort)?.label ?? 'Relevância';
}

export { SortSelectorDesktop } from './desktop';
export { SortSelectorMobile } from './mobile';
