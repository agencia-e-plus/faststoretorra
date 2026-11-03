import { useMemo, useState } from 'react';
import { useSearchResultContext } from '../../SearchResultContext';
import type { Facet, SelectedFacet } from '../../../../../hooks/usePLPContext';
import { Icon } from '../../../../ui/Icon';
import { formatPrice } from '../../../../../sdk/format';
import {
	formatPriceRangeLabel,
	isPriceFacet,
	parsePriceFacetValue,
	readPriceRanges,
	resolvePriceFilterMode,
	type PriceFilterMode,
} from '../../../../../sdk/vtex/search/priceFacet';
import { PriceRanges } from '../PriceRanges';
import RangePicker from '../RangePicker';
import { FacetFilterValues, type MatcherFilters } from './FacetFilterValues';
import {
	facetSectionTitle,
	isHiddenStorefrontFacet,
	resolveFilterSetupState,
	sortFacetsByFilterSetup,
	useClientPathname,
	type FilterSetup,
} from '../../filterSetup';

type BooleanFacet = Extract<Facet, { __typename: 'StoreFacetBoolean' }>;

type SelectedFacetChip = {
	key: string;
	value: string;
	label: string;
	category: string;
};

export type DesktopFacetsProps = {
	filterSetup?: FilterSetup[];
	matchersFilters?: MatcherFilters[];
	priceFilter?: PriceFilterMode;
	variant?: 'sidebar' | 'drawer';
	onClose?: () => void;
};

const FACETS_SKELETON_ROWS = 5;

const DesktopFacetsSkeleton = ({ variant }: { variant: 'sidebar' | 'drawer' }) => {
	const panel = (
		<div className="p-2" aria-hidden aria-busy="true">
			<ul className="flex flex-col pr-2">
				<div className="border-neutral-3 relative flex flex-col border-b pb-4">
					<div className="flex items-center gap-2">
						<div className="a-skeleton h-4 w-4 shrink-0 rounded" />
						<div className="a-skeleton h-5 w-28 rounded" />
					</div>
				</div>
				{Array.from({ length: FACETS_SKELETON_ROWS }, (_, index) => (
					<li
						key={`facet-skeleton-${index}`}
						className="border-neutral-3 flex flex-col border-b last:border-none"
					>
						<div className="flex items-center justify-between px-1.5 py-4">
							<div className="a-skeleton h-4 w-24 rounded" />
							<div className="a-skeleton h-2 w-4 rounded" />
						</div>
						{index === 0 ? (
							<div className="flex flex-col gap-2 pb-4 pl-1.5">
								<div className="a-skeleton h-3.5 w-full rounded" />
								<div className="a-skeleton h-3.5 w-4/5 rounded" />
								<div className="a-skeleton h-3.5 w-3/5 rounded" />
							</div>
						) : null}
					</li>
				))}
			</ul>
		</div>
	);

	if (variant === 'drawer') return panel;

	return <aside className="desktop:block hidden w-min min-w-[253px]">{panel}</aside>;
};

function rangeFacetIsActive(
	facet: Extract<Facet, { __typename: 'StoreFacetRange' }>,
	selectedFacets: SelectedFacet[],
): boolean {
	if (selectedFacets.some((selected) => selected.key === facet.key)) return true;

	return facet.min.selected !== facet.min.absolute || facet.max.selected !== facet.max.absolute;
}

function FacetRangeBlock({
	facet,
	onApply,
}: {
	facet: Extract<Facet, { __typename: 'StoreFacetRange' }>;
	onApply: (min: number, max: number) => void;
}) {
	const formatValue =
		facet.key.toLowerCase() === 'price'
			? formatPrice
			: (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

	return (
		<div className="pt-1 pb-7">
			<RangePicker
				limits={{ min: facet.min.absolute, max: facet.max.absolute }}
				selected={{ from: facet.min.selected, to: facet.max.selected }}
				formatValue={formatValue}
				onValueCommit={onApply}
			/>
			<p className="text-neutral-2 font-lato mt-2 text-xs">
				{formatValue(facet.min.absolute)} — {formatValue(facet.max.absolute)}
			</p>
		</div>
	);
}

export const DesktopFacets = ({
	filterSetup,
	matchersFilters = [],
	priceFilter,
	variant = 'sidebar',
	onClose,
}: DesktopFacetsProps) => {
	const priceFilterMode = resolvePriceFilterMode(priceFilter);
	const {
		availableFacets,
		selectedFacets,
		toggleFacet,
		removeFacet,
		removeAllFacets,
		setRangeFacet,
		togglePriceRange,
		isLoading,
	} = useSearchResultContext();
	const currentPath = useClientPathname();
	/** Preferência do usuário ao abrir/fechar accordion — evita o `open={false}` forçar fechar no re-render após aplicar filtro. */
	const [userOpenState, setUserOpenState] = useState<Record<string, boolean>>({});

	const visibleFacets = useMemo(() => {
		const sorted = sortFacetsByFilterSetup(availableFacets, filterSetup);

		return sorted.filter((facet) => {
			if (isHiddenStorefrontFacet(facet)) return false;
			if (facet.__typename === 'StoreFacetBoolean' && facet.values.length === 0) return false;

			const hasSelectedValues =
				facet.__typename === 'StoreFacetRange'
					? rangeFacetIsActive(facet, selectedFacets)
					: selectedFacets.some((sf) => sf.key === facet.key) ||
						(facet.__typename === 'StoreFacetBoolean' && facet.values.some((v) => v.selected));

			const { hide } = resolveFilterSetupState(filterSetup, facet.label, currentPath, { hasSelectedValues });

			return !hide;
		});
	}, [availableFacets, currentPath, filterSetup, selectedFacets]);

	const selectedLabels = useMemo((): SelectedFacetChip[] => {
		const booleanFacets = availableFacets.filter((f): f is BooleanFacet => f.__typename === 'StoreFacetBoolean');
		const byKey = new Map(booleanFacets.map((f) => [f.key, f]));
		const acc: SelectedFacetChip[] = [];

		if (priceFilterMode === 'ranges') {
			for (const sf of selectedFacets) {
				if (!isPriceFacet(sf)) continue;
				const parsed = parsePriceFacetValue(sf.value);
				if (!parsed) continue;
				if (acc.some((chip) => chip.key === sf.key && chip.value === sf.value)) continue;
				acc.push({
					key: sf.key,
					value: sf.value,
					label: formatPriceRangeLabel(parsed.from, parsed.to),
					category: 'Preço',
				});
			}
		}

		for (const sf of selectedFacets) {
			if (sf.key === 'available' || isHiddenStorefrontFacet(sf)) continue;
			const facet = byKey.get(sf.key);
			// Departamento = contexto da PLP (category-1); chip não ajuda a limpar sem sair da página.
			if (!facet || facet.label === 'Departamento') continue;
			const meta = facet.values.find((v) => v.value === sf.value);
			if (!meta) continue;
			if (acc.some((c) => c.key === sf.key && c.value === sf.value)) continue;
			acc.push({
				key: sf.key,
				value: sf.value,
				label: meta.label,
				category: facet.label,
			});
		}

		return acc.filter((c) => c.category !== 'available');
	}, [availableFacets, priceFilterMode, selectedFacets]);

	const closeIfDrawer = () => {
		if (variant === 'drawer') onClose?.();
	};

	const onToggleBoolean = (key: string, value: string) => {
		toggleFacet({ key, value });
		closeIfDrawer();
	};

	const onRemoveChip = (facet: SelectedFacet) => removeFacet(facet);

	const onClearAll = () => removeAllFacets();

	if (visibleFacets.length === 0 && selectedLabels.length === 0) {
		if (isLoading) return <DesktopFacetsSkeleton variant={variant} />;
		return null;
	}

	const panel = (
		<div className="p-2">
			<ul className="flex scrollbar-none flex-col overflow-y-scroll pr-2 md:max-h-none">
				<div className="border-neutral-3 relative flex flex-col border-b pb-4">
					<div className="flex items-center gap-2">
						<Icon id="Filter" width={16} height={16} className="text-primary-700" />
						<span className="text-neutral-0 font-lato text-lg font-bold">Filtrado por</span>
					</div>

					{variant === 'drawer' && onClose ? (
						<button
							type="button"
							className="text-neutral-0 absolute -top-1 right-0 z-20 cursor-pointer p-2"
							onClick={onClose}
							aria-label="Fechar filtro"
						>
							<Icon id="XMark" width={24} height={24} />
						</button>
					) : null}

					{selectedLabels.length > 0 ? (
						<>
							<div className="mt-4 flex flex-wrap items-center gap-2">
								{selectedLabels.map((currentItem) => (
									<span
										key={`${currentItem.key}-${currentItem.value}`}
										className="text-primary-700 border-primary-700 font-lato relative flex min-w-[70px] items-center gap-1 rounded-full border px-[9px] py-[6px] text-center text-sm"
									>
										{currentItem.label}
										<button
											type="button"
											className="text-primary-700 absolute -top-1 -right-1 cursor-pointer p-0.5"
											aria-label={`Remover filtro ${currentItem.label}`}
											onClick={() => onRemoveChip(currentItem)}
										>
											<Icon id="Close" width={15} height={15} />
										</button>
									</span>
								))}
							</div>

							<button
								type="button"
								onClick={onClearAll}
								className="text-neutral-1 font-lato mt-4 flex cursor-pointer items-center justify-center gap-1 text-xs"
							>
								Limpar todos os Filtros X
							</button>
						</>
					) : null}
				</div>

				{visibleFacets.map((facet, index) => {
					const hasSelectedValues =
						facet.__typename === 'StoreFacetRange'
							? rangeFacetIsActive(facet, selectedFacets)
							: selectedFacets.some((sf) => sf.key === facet.key) ||
								(facet.__typename === 'StoreFacetBoolean' && facet.values.some((v) => v.selected));

					const setupState = resolveFilterSetupState(filterSetup, facet.label, currentPath, {
						hasSelectedValues,
					});

					const defaultOpen = filterSetup?.length ? setupState.startOpen : index === 0 || hasSelectedValues;
					const isFacetOpen = userOpenState[facet.key] ?? defaultOpen;

					const title = facetSectionTitle(facet.label);

					return (
						<li
							key={`${facet.__typename}-${facet.key}`}
							className="border-neutral-3 flex flex-col border-b last:border-none"
						>
							<details
								className="group"
								open={isFacetOpen}
								onToggle={(event) => {
									const nextOpen = event.currentTarget.open;
									setUserOpenState((prev) => {
										if (prev[facet.key] === nextOpen) return prev;
										return { ...prev, [facet.key]: nextOpen };
									});
								}}
							>
								<summary className="flex cursor-pointer items-center justify-between px-1.5">
									<span className="text-neutral-0 font-lato block py-4 font-semibold">{title}</span>
									<Icon
										id="Arrow"
										width={17}
										height={8}
										strokeWidth={16}
										className="text-primary-700 rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
									/>
								</summary>

								{facet.__typename === 'StoreFacetRange' ? (
									priceFilterMode === 'ranges' && isPriceFacet(facet) && readPriceRanges(facet).length > 0 ? (
										<PriceRanges
											facetKey={facet.key}
											facetLabel={facet.label}
											ranges={readPriceRanges(facet)}
											selectedFacets={selectedFacets}
											onToggle={(from, to) => {
												togglePriceRange(facet.key, from, to);
												closeIfDrawer();
											}}
										/>
									) : (
										<FacetRangeBlock
											facet={facet}
											onApply={(min, max) => {
												setRangeFacet(facet.key, min, max);
												closeIfDrawer();
											}}
										/>
									)
								) : facet.label === 'Categoria' || facet.label === 'Departamento' ? (
									<FacetFilterValues
										facet={facet}
										selectedFacets={selectedFacets}
										matchersFilters={matchersFilters}
										placeholder={`Busque por ${facet.label.toLowerCase()}`}
										onToggleValue={onToggleBoolean}
									/>
								) : facet.label === 'Tamanho' ? (
									<FacetFilterValues
										facet={facet}
										selectedFacets={selectedFacets}
										placeholder="Busque por tamanho"
										onToggleValue={onToggleBoolean}
									/>
								) : (
									<FacetFilterValues
										facet={facet}
										selectedFacets={selectedFacets}
										onToggleValue={onToggleBoolean}
									/>
								)}
							</details>
						</li>
					);
				})}
			</ul>
		</div>
	);

	if (variant === 'drawer') {
		return panel;
	}

	return <aside className="desktop:block hidden w-min min-w-[253px]">{panel}</aside>;
};
