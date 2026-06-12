import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AvailableIcons } from '../../ui/Icon';

export type GalleryMobileLayout = 'LayoutMosaic' | 'LayoutSquare' | 'LayoutHorizontal';

const GALLERY_LAYOUT_STORAGE_KEY = 'gallery-layout';
const LAYOUTS: GalleryMobileLayout[] = ['LayoutMosaic', 'LayoutSquare', 'LayoutHorizontal'];

export const LAYOUT_ICON_MAP: Record<GalleryMobileLayout, AvailableIcons> = {
	LayoutMosaic: 'LayoutMosaic',
	LayoutSquare: 'LayoutSquare',
	LayoutHorizontal: 'LayoutHorizontal',
};

function readGalleryMobileLayout(): GalleryMobileLayout {
	if (typeof window === 'undefined') return 'LayoutMosaic';

	const stored = localStorage.getItem(GALLERY_LAYOUT_STORAGE_KEY);
	if (stored && LAYOUTS.includes(stored as GalleryMobileLayout)) {
		return stored as GalleryMobileLayout;
	}

	return 'LayoutMosaic';
}

export function mobileLayoutToGalleryAttrs(layout: GalleryMobileLayout) {
	switch (layout) {
		case 'LayoutMosaic':
			return { mobileColsLayout: 'cols-2' as const, mosaicoMobile: true };
		case 'LayoutSquare':
			return { mobileColsLayout: 'cols-2' as const, mosaicoMobile: false };
		case 'LayoutHorizontal':
			return { mobileColsLayout: 'cols-1' as const, mosaicoMobile: false };
	}
}

type GalleryLayoutContextValue = {
	mobileLayout: GalleryMobileLayout;
	setMobileLayout: (layout: GalleryMobileLayout) => void;
	mobileColsLayout: 'cols-1' | 'cols-2';
	mosaicoMobile: boolean;
};

const GalleryLayoutContext = createContext<GalleryLayoutContextValue | null>(null);

export function GalleryLayoutProvider({ children }: { children: ReactNode }) {
	const [mobileLayout, setMobileLayoutState] = useState<GalleryMobileLayout>('LayoutMosaic');

	useEffect(() => {
		setMobileLayoutState(readGalleryMobileLayout());
	}, []);

	const setMobileLayout = (layout: GalleryMobileLayout) => {
		setMobileLayoutState(layout);
		localStorage.setItem(GALLERY_LAYOUT_STORAGE_KEY, layout);
	};

	const { mobileColsLayout, mosaicoMobile } = mobileLayoutToGalleryAttrs(mobileLayout);

	return (
		<GalleryLayoutContext.Provider value={{ mobileLayout, setMobileLayout, mobileColsLayout, mosaicoMobile }}>
			{children}
		</GalleryLayoutContext.Provider>
	);
}

export function useGalleryLayout() {
	const ctx = useContext(GalleryLayoutContext);
	if (!ctx) {
		throw new Error('useGalleryLayout must be used within GalleryLayoutProvider');
	}
	return ctx;
}
