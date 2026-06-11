import { useEffect, useState } from 'react';
import { Icon, type AvailableIcons } from '../../ui/Icon';

const COLS_QUANTITY_STORAGE_KEY = 'cols-quantity';
const COLS_QUANTITY_OPTIONS = [3, 4] as const;

export type GalleryColsQuantity = (typeof COLS_QUANTITY_OPTIONS)[number];
export type GalleryColsLayout = `cols-${GalleryColsQuantity}`;

const ICON_MAP: Record<GalleryColsQuantity, AvailableIcons> = {
	3: 'Vertical3Bars',
	4: 'Vertical4Bars',
};

function readGalleryColsQuantity(): GalleryColsQuantity {
	if (typeof window === 'undefined') return 3;

	const stored = localStorage.getItem(COLS_QUANTITY_STORAGE_KEY);
	const parsed = stored ? Number.parseInt(stored, 10) : 3;

	return parsed === 4 ? 4 : 3;
}

export function useGalleryColsLayout() {
	const [colsQuantity, setColsQuantity] = useState<GalleryColsQuantity>(3);

	useEffect(() => {
		setColsQuantity(readGalleryColsQuantity());
	}, []);

	const setGalleryColsQuantity = (quantity: GalleryColsQuantity) => {
		setColsQuantity(quantity);
		localStorage.setItem(COLS_QUANTITY_STORAGE_KEY, `${quantity}`);
	};

	return {
		colsLayout: `cols-${colsQuantity}` as GalleryColsLayout,
		colsQuantity,
		setGalleryColsQuantity,
	};
}

export interface GallerySwitcherProps {
	colsQuantity: GalleryColsQuantity;
	onChange: (quantity: GalleryColsQuantity) => void;
}

export const GallerySwitcher = ({ colsQuantity, onChange }: GallerySwitcherProps) => {
	return (
		<div className="desktop:flex hidden items-center gap-2">
			{COLS_QUANTITY_OPTIONS.map((quantity) => (
				<button
					key={quantity}
					type="button"
					data-active={colsQuantity === quantity}
					className="group cursor-pointer"
					aria-label={`Exibir ${quantity} colunas`}
					onClick={() => onChange(quantity)}
				>
					<Icon
						id={ICON_MAP[quantity]}
						width={30}
						height={20}
						strokeWidth={16}
						className="text-neutral-3 group-data-[active=true]:text-neutral-1 transition-all duration-300"
					/>
				</button>
			))}
		</div>
	);
};
