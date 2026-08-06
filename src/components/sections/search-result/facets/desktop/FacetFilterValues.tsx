import { useMemo, useState } from 'react';
import type { Facet, SelectedFacet } from '../../../../../hooks/usePLPContext';
import { sortFacetValuesBySelected } from '../../filterSetup';
import { Icon } from '../../../../ui/Icon';
import { formatPrice } from '../../../../../sdk/format';

export type MatcherFilters = {
	matcher: string;
	filtersLabelsToHide: string[];
};

const VALUES_TO_HIDE = ['looks-torra'] as const;

function matchCanonical(matcher: string, canonical: string): boolean {
	const canonicalWithoutHost = canonical.replace(/^https?:\/\/[^/]+/, '');
	return new RegExp(`^${matcher}`).test(canonicalWithoutHost);
}

function matchersFiltersToHide(matchers: MatcherFilters[] | undefined, pathname: string): string[] | undefined {
	if (!pathname || !matchers?.length) return undefined;

	return matchers
		.filter((item) => item.filtersLabelsToHide.length > 0)
		.filter((item) => matchCanonical(item.matcher, pathname))
		.flatMap((item) => item.filtersLabelsToHide);
}

type BooleanFacet = Extract<Facet, { __typename: 'StoreFacetBoolean' }>;

export type FacetFilterValuesProps = {
	facet: BooleanFacet;
	/** Usado para refletir a seleção na hora (antes da nova resposta da API atualizar `facet.values[].selected`). */
	selectedFacets: SelectedFacet[];
	placeholder?: string;
	matchersFilters?: MatcherFilters[];
	onToggleValue: (facetKey: string, value: string) => void;
	pendingValue?: string | null;
};

const fuzzyMatch = (query: string, label: string) => {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return label.toLowerCase().includes(q);
};

function SearchField({
	placeholder,
	value,
	onChange,
}: {
	placeholder: string;
	value: string;
	onChange: (v: string) => void;
}) {
	return (
		<div className="border-neutral-4 relative mb-4 flex h-9 w-full items-center rounded-full border bg-[#FAFAFA]">
			<input
				type="search"
				placeholder={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				className="placeholder:text-neutral-2 placeholder:font-lato mb-1 w-full rounded-full bg-transparent px-4 text-sm outline-none placeholder:text-xs"
			/>
			<Icon
				className="text-primary-700 absolute top-1/2 right-3 -translate-y-1/2"
				id="MagnifyingGlass"
				width={16}
				height={16}
				strokeWidth={0.01}
			/>
		</div>
	);
}

export function FacetFilterValues({
	facet,
	selectedFacets,
	placeholder,
	matchersFilters,
	onToggleValue,
	pendingValue,
}: FacetFilterValuesProps) {
	const { values, label: filterLabel, key: facetKey } = facet;
	const [search, setSearch] = useState('');

	const selectedValuesForKey = useMemo(() => {
		const next = new Set<string>();
		for (const sf of selectedFacets) {
			if (sf.key === facetKey) next.add(sf.value);
		}
		return next;
	}, [selectedFacets, facetKey]);

	const hideMatchedFilters = useMemo(
		() =>
			typeof window !== 'undefined'
				? matchersFiltersToHide(matchersFilters, window.location.pathname)
				: undefined,
		[matchersFilters],
	);

	const baseList = useMemo(() => {
		let list = [...values];

		if (filterLabel === 'Preço') {
			list.sort((a, b) => {
				const [deA] = a.label.split(':');
				const [deB] = b.label.split(':');
				return Number(deA) - Number(deB);
			});
		}

		return sortFacetValuesBySelected(list, selectedValuesForKey);
	}, [filterLabel, values, selectedValuesForKey]);

	const filteredValues = useMemo(() => baseList.filter((item) => fuzzyMatch(search, item.label)), [baseList, search]);

	const filtersMatched =
		filterLabel === 'Categoria'
			? filteredValues.filter((item) => !hideMatchedFilters?.includes(item.label))
			: filteredValues;

	if (filterLabel === 'Tamanho') {
		return (
			<div className="pb-7">
				{placeholder ? <SearchField placeholder={placeholder} value={search} onChange={setSearch} /> : null}
				<ul className="flex flex-wrap gap-2">
					{baseList.map(({ label, value }, index) => {
						if (VALUES_TO_HIDE.includes(value as (typeof VALUES_TO_HIDE)[number])) return null;

						const domKey = `${facetKey}-${value}-${index}`;
						const dimmed = search !== '' && !label.toLowerCase().includes(search.toLowerCase());
						const isPending = pendingValue === value;
						const selected = selectedValuesForKey.has(value);

						return (
							<button
								type="button"
								key={domKey}
								title={label}
								disabled={isPending}
								className={`border-grey-200 hover:bg-grey-100 relative flex h-8 min-w-[32px] items-center justify-center border transition-all ${
									selected ? 'bg-primary-700 border-0 text-white' : 'text-neutral-1'
								} ${dimmed ? 'opacity-10' : ''}`}
								onClick={() => onToggleValue(facetKey, value)}
								data-insights-filter={`${facetKey}:${value}`}
							>
								<span className="font-lato grid place-content-center p-2 text-center text-sm">
									{label}
								</span>
								{isPending ? (
									<Icon
										id="Spinner"
										width={20}
										height={20}
										className="absolute animate-spin text-black opacity-100"
									/>
								) : null}
							</button>
						);
					})}
				</ul>
			</div>
		);
	}

	return (
		<div className="pb-7">
			{placeholder ? <SearchField placeholder={placeholder} value={search} onChange={setSearch} /> : null}

			<div className="relative">
				{filteredValues.length > 10 ? (
					<details className="peer group/details absolute bottom-[2px] z-1 translate-y-full select-none">
						<summary className="text-primary-700 font-lato cursor-pointer list-none text-sm marker:content-none">
							<span className="block group-open/details:hidden">Ver mais (+)</span>
							<span className="hidden group-open/details:block">Ver menos (-)</span>
						</summary>
					</details>
				) : null}

				<div
					className={
						filteredValues.length > 10
							? 'h-[366px] overflow-hidden pb-2 transition-all duration-300 peer-open:h-auto'
							: ''
					}
				>
					<ul className="flex flex-col flex-wrap pb-0">
						{filtersMatched.map(({ label, value }, index) => {
							if (VALUES_TO_HIDE.includes(value as (typeof VALUES_TO_HIDE)[number])) return null;

							const splitLabel = label.split(':');
							const isPrice = filterLabel === 'Preço' && splitLabel.length === 2;
							const content = isPrice
								? `De ${formatPrice(Number(splitLabel[0]))} até ${formatPrice(Number(splitLabel[1]))}`
								: label;

							const domKey = `${facetKey}-${value}-${index}`;
							const dimmed = search !== '' && !label.toLowerCase().includes(search.toLowerCase());
							const isPending = pendingValue === value;
							const selected = selectedValuesForKey.has(value);

							return (
								<li key={domKey}>
									<button
										type="button"
										className="hover:bg-neutral-3/10 relative flex w-full cursor-pointer items-center gap-2 rounded py-2 text-left"
										title={label}
										disabled={isPending}
										onClick={() => onToggleValue(facetKey, value)}
										data-insights-filter={`${facetKey}:${value}`}
									>
										<span
											className={`border-neutral-3 flex h-5 w-5 shrink-0 items-center justify-center border ${
												selected ? 'bg-primary-700 border-0' : ''
											}`}
										>
											{selected ? (
												<Icon id="Check" width={13} height={13} className="text-white" />
											) : null}
											{isPending ? (
												<Icon
													id="Spinner"
													width={20}
													height={20}
													className="absolute animate-spin text-black opacity-100"
												/>
											) : null}
										</span>
										<span className={`text-sm ${dimmed ? 'opacity-10' : ''}`}>{content}</span>
									</button>
								</li>
							);
						})}
					</ul>
				</div>
			</div>
		</div>
	);
}
