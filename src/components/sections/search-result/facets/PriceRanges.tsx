import type { Facet, SelectedFacet } from '../../../../hooks/usePLPContext';
import {
	formatPriceFacetValue,
	parsePriceFacetValue,
	type PriceFacetRange,
} from '../../../../sdk/vtex/search/priceFacet';
import { FacetFilterValues } from './desktop/FacetFilterValues';

type BooleanFacet = Extract<Facet, { __typename: 'StoreFacetBoolean' }>;

export type PriceRangesProps = {
	facetKey: string;
	facetLabel: string;
	ranges: PriceFacetRange[];
	selectedFacets: SelectedFacet[];
	onToggle: (from: number, to: number) => void;
};

export function PriceRanges({ facetKey, facetLabel, ranges, selectedFacets, onToggle }: PriceRangesProps) {
	const facet: BooleanFacet = {
		__typename: 'StoreFacetBoolean',
		key: facetKey,
		label: facetLabel,
		values: ranges.map((range) => ({
			label: formatPriceFacetValue(range.from, range.to),
			value: formatPriceFacetValue(range.from, range.to),
			quantity: range.quantity,
			selected: range.selected,
		})),
	};

	const normalizedSelected = selectedFacets.map((selected) => {
		if (selected.key !== facetKey) return selected;

		const parsed = parsePriceFacetValue(selected.value);
		if (!parsed) return selected;

		return { key: selected.key, value: formatPriceFacetValue(parsed.from, parsed.to) };
	});

	return (
		<div data-price-filter="ranges">
			<FacetFilterValues
				facet={facet}
				selectedFacets={normalizedSelected}
				onToggleValue={(_key, value) => {
					const parsed = parsePriceFacetValue(value);
					if (!parsed) return;
					onToggle(parsed.from, parsed.to);
				}}
			/>
		</div>
	);
}
