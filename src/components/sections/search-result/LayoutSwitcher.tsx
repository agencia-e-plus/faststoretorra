import { Icon } from '../../ui/Icon';
import { LAYOUT_ICON_MAP, useGalleryLayout, type GalleryMobileLayout } from './GalleryLayoutContext';

const LAYOUTS: GalleryMobileLayout[] = ['LayoutMosaic', 'LayoutSquare', 'LayoutHorizontal'];

export const LayoutSwitcher = () => {
	const { mobileLayout, setMobileLayout } = useGalleryLayout();

	return (
		<div className="flex items-center gap-2">
			{LAYOUTS.map((layout) => (
				<button
					key={layout}
					type="button"
					data-active={mobileLayout === layout}
					className="group cursor-pointer px-1 py-2"
					aria-label={`Layout ${layout}`}
					onClick={() => setMobileLayout(layout)}
				>
					<Icon
						id={LAYOUT_ICON_MAP[layout]}
						width={30}
						height={20}
						className="text-neutral-3 group-data-[active=true]:text-primary-700 transition-all duration-300"
					/>
				</button>
			))}
		</div>
	);
};
