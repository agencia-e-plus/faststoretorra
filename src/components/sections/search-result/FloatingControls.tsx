import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Icon } from '../../ui/Icon';
import { DesktopFacets } from './facets';
import { LayoutSwitcher } from './LayoutSwitcher';
import { SortSelectorMobile } from './sort';
import type { FilterSetup } from './filterSetup';
import type { PriceFilterMode } from '../../../sdk/vtex/search/priceFacet';

export type FloatingControlsProps = {
	filterSetup?: FilterSetup[];
	priceFilter?: PriceFilterMode;
};

export const FloatingControls = ({ filterSetup, priceFilter = 'ranges' }: FloatingControlsProps) => {
	const [isFilterOpen, setIsFilterOpen] = useState(false);

	useEffect(() => {
		if (!isFilterOpen) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, [isFilterOpen]);

	return (
		<div className="bg-neutral-5 desktop:hidden fixed bottom-0 left-0 z-60 flex h-[64px] w-full items-center justify-evenly pt-2 pb-3">
			<div>
				<button
					type="button"
					className="text-neutral-0 flex cursor-pointer items-center p-3 text-sm"
					onClick={() => setIsFilterOpen(true)}
				>
					Filtrar
					<Icon id="FilterList" width={16} height={16} className="text-primary-700 ml-1" />
				</button>
			</div>

			<div className="h-full w-px border-r border-[#D9D9D9]" />

			<div>
				<SortSelectorMobile />
			</div>

			<div className="h-full w-px border-r border-[#D9D9D9]" />

			<div>
				<LayoutSwitcher />
			</div>

			<Modal
				open={isFilterOpen}
				onClose={() => setIsFilterOpen(false)}
				className="desktop:[&_.modal-box]:max-w-[25vw] z-60 [&_.modal-backdrop]:bg-black/50 [&_.modal-box]:absolute [&_.modal-box]:top-0 [&_.modal-box]:right-0 [&_.modal-box]:h-full [&_.modal-box]:max-h-none [&_.modal-box]:w-full [&_.modal-box]:max-w-full [&_.modal-box]:overflow-y-auto [&_.modal-box]:bg-white"
			>
				<DesktopFacets
					filterSetup={filterSetup}
					priceFilter={priceFilter}
					variant="drawer"
					onClose={() => setIsFilterOpen(false)}
				/>
			</Modal>
		</div>
	);
};
