import { useCallback, useEffect, useId, useState } from 'react';
import { useSearchResultContext } from '../SearchResultContext';
import { Icon } from '../../../ui/Icon';
import { getSortOptions, type SearchSort } from '.';

/**
 * Mobile — sheet inferior + overlay (como ordenação no `FloatingControls` da Deco).
 * Não usado na PLP neste momento; exportado para uso futuro.
 */
export const SortSelectorMobile = () => {
	const [open, setOpen] = useState(false);
	const { sort, setSort, searchEngine } = useSearchResultContext();
	const sortOptions = getSortOptions(searchEngine);
	const headingId = useId();

	const applySort = useCallback(
		(next: SearchSort) => {
			setSort(next);
			setOpen(false);
		},
		[setSort],
	);

	useEffect(() => {
		if (!open) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, [open]);

	return (
		<div className="relative">
			<button
				type="button"
				className="text-neutral-0 flex cursor-pointer items-center p-3 text-sm"
				onClick={() => setOpen(true)}
				aria-expanded={open}
				aria-haspopup="dialog"
			>
				Ordenação
				<Icon id="OrderBy" width={16} height={16} className="text-primary-700 ml-1" />
			</button>

			{open ? (
				<div className="fixed inset-0 z-60 flex items-end justify-center" role="presentation">
					<button
						type="button"
						className="absolute inset-0 z-60 bg-black/50"
						aria-label="Fechar ordenação"
						onClick={() => setOpen(false)}
					/>
					<div
						className="scroll-height relative z-70 max-h-[85vh] w-full overflow-y-auto bg-white px-2 py-6 duration-300"
						role="dialog"
						aria-labelledby={headingId}
					>
						<div className="flex items-center justify-between p-4 pb-4 pl-1">
							<h3 id={headingId} className="flex items-center">
								<Icon id="OrderBy" width={16} height={16} className="text-primary-700 ml-1" />
								<span className="text-grey-800 ml-2 text-lg font-bold">Ordenar por</span>
							</h3>
							<button
								type="button"
								className="cursor-pointer p-1"
								aria-label="Fechar"
								onClick={() => setOpen(false)}
							>
								<Icon id="XMark" className="text-neutral-0" width={24} height={24} />
							</button>
						</div>
						<div className="border-neutral-3 border-t pt-4">
							<ul className="grid gap-y-5">
								{sortOptions.map(({ value, label }) => (
									<li key={value} className="pl-5">
										<button
											type="button"
											className="text-neutral-0 text-left text-sm"
											data-active={sort === value ? 'true' : undefined}
											onClick={() => applySort(value)}
										>
											{label}
										</button>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			) : null}
		</div>
	);
};
