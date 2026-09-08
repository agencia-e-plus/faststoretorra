import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchResultContext } from '../SearchResultContext';
import { Icon } from '../../../ui/Icon';
import { getSortOptions, labelForSort, type SearchSort } from '.';

/** Desktop — paridade com `Sort.tsx` da Deco (dropdown, não modal). */
export const SortSelectorDesktop = () => {
	const [open, setOpen] = useState(false);
	const { sort, setSort, searchEngine } = useSearchResultContext();
	const rootRef = useRef<HTMLDivElement>(null);
	const sortOptions = getSortOptions(searchEngine);

	const applySort = useCallback(
		(next: SearchSort) => {
			setSort(next);
			setOpen(false);
		},
		[setSort],
	);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (e: PointerEvent) => {
			if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
				setOpen(false);
			}
		};
		document.addEventListener('pointerdown', onPointerDown);
		return () => document.removeEventListener('pointerdown', onPointerDown);
	}, [open]);

	const currentLabel = labelForSort(sort, searchEngine);

	return (
		<div className="desktop:flex hidden items-center gap-2" ref={rootRef}>
			<span className="text-neutral-0 font-lato desktop:block hidden min-w-20 text-sm">Ordenar por</span>
			<div className="desktop:min-w-48 relative w-fit">
				<button
					type="button"
					className="border-neutral-4 font-lato text-neutral-0 flex w-full cursor-pointer items-center justify-between border p-3 text-sm font-bold"
					onClick={() => setOpen((v) => !v)}
					aria-expanded={open}
					aria-haspopup="listbox"
				>
					{currentLabel}
					<Icon
						id="Arrow"
						width={17}
						height={8}
						strokeWidth={16}
						className={`text-primary-700 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
					/>
				</button>
				{open ? (
					<div
						className="border-neutral-4 absolute top-full -left-px z-20 box-content w-full [scrollbar-width:none] border-r border-b border-l bg-white shadow-lg [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
						role="listbox"
					>
						<div className="flex flex-col gap-y-2.5 p-3">
							{sortOptions.map(({ value, label }) => (
								<button
									key={value}
									type="button"
									role="option"
									aria-selected={sort === value}
									className="text-neutral-0 font-lato desktop:text-xs cursor-pointer py-0.5 text-left text-sm"
									onClick={() => applySort(value)}
								>
									{label}
								</button>
							))}
						</div>
					</div>
				) : null}
			</div>
		</div>
	);
};
