import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../ui/Modal';
import { Icon } from '../../ui/Icon';
import { DesktopFacets } from './facets';
import { LayoutSwitcher } from './LayoutSwitcher';
import { SortSelectorMobile } from './sort';
import type { FilterSetup } from './filterSetup';

export type FloatingControlsProps = {
	filterSetup?: FilterSetup[];
};

export const FloatingControls = ({ filterSetup }: FloatingControlsProps) => {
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
		<div className="bg-neutral-5 desktop:hidden fixed bottom-0 left-0 z-60 flex h-16 w-full items-center justify-evenly pt-2 pb-3">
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

			<div className="border-neutral-4 h-full w-px border-r" />

			<div>
				<SortSelectorMobile />
			</div>

			<div className="border-neutral-4 h-full w-px border-r" />

			<div>
				<LayoutSwitcher />
			</div>

			<Modal
				open={isFilterOpen}
				onClose={() => setIsFilterOpen(false)}
				className="desktop:[&_[data-modal-box]]:max-w-md z-60 [&_[data-modal-backdrop]]:bg-black/50 [&_[data-modal-box]]:absolute [&_[data-modal-box]]:top-0 [&_[data-modal-box]]:right-0 [&_[data-modal-box]]:h-full [&_[data-modal-box]]:max-h-none [&_[data-modal-box]]:w-full [&_[data-modal-box]]:max-w-full [&_[data-modal-box]]:overflow-y-auto [&_[data-modal-box]]:bg-white"
			>
				<DesktopFacets filterSetup={filterSetup} variant="drawer" onClose={() => setIsFilterOpen(false)} />
			</Modal>
		</div>
	);
};
