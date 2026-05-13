'use client';

import { useSearch, setFacet as mergeFacet, toggleFacet } from '@faststore/sdk';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import type {
	DesktopFiltersFacet,
	DesktopFiltersFacetBoolean,
	DesktopFiltersSelectedItem,
	DesktopProductFiltersProps,
} from './desktop-filters.types';
import { Icon } from '../../ui/Icon';

const FILTER_LABEL_MAP: Record<string, string> = {
	Departments: 'Departamento',
	Departamento: 'Departamento',
	Brands: 'Marcas',
	PriceRanges: 'Faixas de preço',
};

/** Keys from VTEX / IS that are not shown as “pills” in the Deco “Filtrado por” row. */
const CHIP_KEYS_SKIP = new Set(['fuzzy', 'operator']);

const brl = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);

function isSetExpanded(expanded: DesktopProductFiltersProps['expanded']): expanded is Set<number> {
	return typeof Set !== 'undefined' && expanded instanceof Set;
}

function resolveAccordionExpanded(
	expanded: DesktopProductFiltersProps['expanded'],
	facetCount: number,
	hasDispatch: boolean,
): Set<number> {
	if (isSetExpanded(expanded)) {
		return expanded;
	}
	if (!hasDispatch) {
		return new Set(Array.from({ length: facetCount }, (_, i) => i));
	}
	return new Set();
}

function findValueLabel(facets: DesktopFiltersFacet[], key: string, value: string): string {
	for (const facet of facets) {
		if (facet.__typename !== 'StoreFacetBoolean') continue;
		if (facet.key !== key) continue;
		const hit = facet.values?.find((v) => v.value === value);
		if (hit) return hit.label;
	}
	return value;
}

function visibleChips(
	facets: DesktopFiltersFacet[],
	selected: DesktopFiltersSelectedItem[],
): DesktopFiltersSelectedItem[] {
	return selected.filter((s) => !CHIP_KEYS_SKIP.has(s.key));
}

const BooleanFacetList = ({
	facet,
	search,
	onToggle,
}: {
	facet: DesktopFiltersFacetBoolean;
	search: string;
	onToggle: (facetKey: string, value: string) => void;
}) => {
	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		if (!q) return facet.values;
		return facet.values.filter((v) => v.label.toLowerCase().includes(q));
	}, [facet.values, search]);

	return (
		<ul className="max-h-[min(50vh,22rem)] space-y-2 overflow-y-auto pr-1 pb-4">
			{filtered.map((item) => (
				<li key={`${facet.key}-${item.value}`}>
					<label className="font-lato text-neutral-0 flex cursor-pointer items-start gap-2 text-sm">
						<input
							type="checkbox"
							className="accent-primary-700 mt-0.5 size-4 shrink-0"
							checked={item.selected}
							onChange={() => onToggle(facet.key, item.value)}
						/>
						<span className="flex-1 leading-tight">
							{item.label}
							<span className="text-neutral-2 ml-1">({item.quantity})</span>
						</span>
					</label>
				</li>
			))}
		</ul>
	);
};

const SizeFacetPills = ({
	facet,
	search,
	onToggle,
}: {
	facet: DesktopFiltersFacetBoolean;
	search: string;
	onToggle: (facetKey: string, value: string) => void;
}) => {
	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		if (!q) return facet.values;
		return facet.values.filter((v) => v.label.toLowerCase().includes(q));
	}, [facet.values, search]);

	return (
		<ul className="flex flex-wrap gap-2 pb-7">
			{filtered.map((item) => (
				<li key={`${facet.key}-${item.value}`}>
					<button
						type="button"
						data-selected={item.selected}
						onClick={() => onToggle(facet.key, item.value)}
						className={twMerge(
							'border-neutral-3 font-lato flex min-h-8 min-w-8 cursor-pointer items-center justify-center border px-2 text-sm transition-colors',
							item.selected
								? 'border-primary-700 bg-primary-700 text-white'
								: 'text-neutral-1 hover:bg-neutral-3/30',
						)}
						title={item.label}
					>
						{item.label}
					</button>
				</li>
			))}
		</ul>
	);
};

export const DesktopProductFilters = ({
	facets,
	selected,
	expanded,
	title,
	testId = 'product-gallery',
	dispatch,
}: DesktopProductFiltersProps) => {
	const router = useRouter();
	const pathname = usePathname() ?? '/';
	const { setState, state, resetInfiniteScroll } = useSearch();
	const hasDispatch = typeof dispatch === 'function';

	const [localExpanded, setLocalExpanded] = useState<Set<number>>(() => {
		if (hasDispatch) return new Set<number>();
		return resolveAccordionExpanded(expanded, facets.length, hasDispatch);
	});

	const accordionExpanded = useMemo(() => {
		if (hasDispatch && isSetExpanded(expanded)) return expanded;
		return localExpanded;
	}, [expanded, hasDispatch, localExpanded]);

	const [facetSearchQuery, setFacetSearchQuery] = useState<Record<string, string>>({});

	const chips = useMemo(() => visibleChips(facets, selected), [facets, selected]);

	const toggleAccordion = (index: number) => {
		if (hasDispatch) {
			dispatch({ type: 'toggleExpanded', payload: index });
			return;
		}
		setLocalExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(index)) next.delete(index);
			else next.add(index);
			return next;
		});
	};

	const applyFacetToggle = useCallback(
		(facetKey: string, value: string) => {
			resetInfiniteScroll(0);
			setState({
				selectedFacets: toggleFacet(state.selectedFacets, { key: facetKey, value }),
				page: 0,
			});
		},
		[resetInfiniteScroll, setState, state.selectedFacets],
	);

	const applyRemoveChip = useCallback(
		(item: DesktopFiltersSelectedItem) => {
			resetInfiniteScroll(0);
			setState({
				selectedFacets: state.selectedFacets.filter((f) => !(f.key === item.key && f.value === item.value)),
				page: 0,
			});
		},
		[resetInfiniteScroll, setState, state.selectedFacets],
	);

	const applyRangeChange = useCallback(
		(facetKey: string, min: number, max: number) => {
			resetInfiniteScroll(0);
			const next = mergeFacet(
				state.selectedFacets.filter((f) => f.key !== facetKey),
				{ key: facetKey, value: `from-${min}-to-${max}` },
				true,
			);
			setState({ selectedFacets: next, page: 0 });
		},
		[resetInfiniteScroll, setState, state.selectedFacets],
	);

	const clearAllFilters = () => {
		const seg = pathname.split('/').filter(Boolean);
		const target = seg[0] ? `/${seg[0]}` : '/';
		router.push(target);
	};

	return (
		<nav
			className="p-2"
			aria-label={title?.trim() || 'Filters'}
			data-testid={testId ? `desktop-${testId}-torra-filters` : undefined}
		>
			<div className="flex max-h-[calc(100vh-8rem)] scrollbar-none flex-col overflow-y-auto pr-2 md:max-h-none">
				<div className="border-neutral-3 relative flex flex-col border-b pb-4">
					<div className="flex items-center gap-2">
						<Icon id="Filter" width={16} height={16} className="text-primary-700" strokeWidth={0.01} />
						<span className="font-lato text-neutral-0 text-lg font-bold">Filtrado por</span>
					</div>

					{/* {chips.length > 0 && (
						<>
							<div className="mt-4 flex flex-wrap items-center gap-2">
								{chips.map((item) => (
									<span
										key={`${item.key}-${item.value}`}
										className="relative min-w-[70px] rounded-full border border-primary-700 px-[9px] py-[6px] text-center font-lato text-sm text-primary-700"
									>
										{findValueLabel(facets, item.key, item.value)}
										<button
											type="button"
											className="absolute -right-1 top-0 cursor-pointer p-0.5"
											aria-label={`Remover ${item.value}`}
											onClick={() => applyRemoveChip(item)}
										>
											<Icon id="Close" width={15} height={15} className="text-primary-700" />
										</button>
									</span>
								))}
							</div>

							<button
								type="button"
								onClick={clearAllFilters}
								className="mt-4 flex cursor-pointer items-center justify-center gap-1"
							>
								<span className="font-lato text-xs text-neutral-1">Limpar todos os Filtros X</span>
							</button>
						</>
					)} */}
				</div>

				{facets.map((facet, idx) => {
					const label = FILTER_LABEL_MAP[facet.label] ?? facet.label;
					const isOpen = accordionExpanded.has(idx);
					const searchKey = facet.key;
					const q = facetSearchQuery[searchKey] ?? '';

					return (
						<div
							key={`${facet.__typename}-${facet.key}`}
							className="border-neutral-3 flex flex-col border-b last:border-none"
						>
							<button
								type="button"
								className="flex w-full cursor-pointer items-center justify-between px-1.5 text-left"
								onClick={() => toggleAccordion(idx)}
								aria-expanded={isOpen}
							>
								<span className="font-lato text-neutral-0 block py-4 font-semibold">{label}</span>
								<Icon
									id="ChevronDown"
									width={20}
									height={20}
									strokeWidth={2}
									className={twMerge(
										'text-primary-700 transition-transform duration-300',
										isOpen && 'rotate-180',
									)}
								/>
							</button>

							{isOpen && facet.__typename === 'StoreFacetBoolean' && (
								<div className="px-1.5">
									{facet.label.toLowerCase() !== 'tamanho' && (
										<div className="border-neutral-3 relative mb-4 flex h-9 w-full items-center rounded-full border bg-[#FAFAFA]">
											<input
												type="search"
												placeholder={`Busque por ${facet.label.toLowerCase()}`}
												value={q}
												onChange={(e) =>
													setFacetSearchQuery((prev) => ({
														...prev,
														[searchKey]: e.target.value,
													}))
												}
												className="font-lato placeholder:font-lato placeholder:text-neutral-2 mb-1 w-full rounded-full bg-transparent px-4 text-xs outline-none"
											/>
											<Icon
												className="text-primary-700 pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
												id="MagnifyingGlass"
												width={16}
												height={16}
												strokeWidth={0.01}
											/>
										</div>
									)}
									{facet.label.toLowerCase() === 'tamanho' ? (
										<SizeFacetPills
											facet={facet as DesktopFiltersFacetBoolean}
											search={q}
											onToggle={applyFacetToggle}
										/>
									) : (
										<BooleanFacetList
											facet={facet as DesktopFiltersFacetBoolean}
											search={q}
											onToggle={applyFacetToggle}
										/>
									)}
								</div>
							)}

							{isOpen &&
								facet.__typename === 'StoreFacetRange' &&
								facet.min != null &&
								facet.max != null && (
									<div className="font-lato text-neutral-0 px-1.5 pb-6 text-sm">
										<p className="text-neutral-1 mb-3">
											{brl(facet.min.selected)} — {brl(facet.max.selected)}
										</p>
										<div className="flex flex-col gap-2">
											<label className="text-neutral-2 flex flex-col gap-1 text-xs">
												Mínimo
												<input
													type="number"
													className="border-neutral-3 rounded border px-2 py-1"
													defaultValue={facet.min.selected}
													onBlur={(e) => {
														const min = Number(e.target.value);
														const max = facet.max!.selected;
														if (!Number.isFinite(min)) return;
														applyRangeChange(facet.key, min, max);
													}}
												/>
											</label>
											<label className="text-neutral-2 flex flex-col gap-1 text-xs">
												Máximo
												<input
													type="number"
													className="border-neutral-3 rounded border px-2 py-1"
													defaultValue={facet.max.selected}
													onBlur={(e) => {
														const max = Number(e.target.value);
														const min = facet.min!.selected;
														if (!Number.isFinite(max)) return;
														applyRangeChange(facet.key, min, max);
													}}
												/>
											</label>
										</div>
									</div>
								)}
						</div>
					);
				})}
			</div>
		</nav>
	);
};
