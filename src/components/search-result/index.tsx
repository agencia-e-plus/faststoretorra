import { ProductGallerySection as RootProductGallerySection, getOverriddenSection } from '@faststore/core';
import { ProductShelfProductCard } from '../product-shelf/ProductShelfProductCard';
import { DesktopProductFilters } from './DesktopProductFilters';
import type { DesktopProductFiltersProps } from './desktop-filters.types';

export const DesktopFilters = (props: DesktopProductFiltersProps) => {
	return <DesktopProductFilters {...props} />;
};

const OverriddenProductGallerySection = getOverriddenSection({
	Section: RootProductGallerySection,
	components: {
		__experimentalFilterDesktop: {
			Component: DesktopFilters,
		},
		__experimentalProductCard: {
			Component: ProductShelfProductCard,
		},
	},
});

export const ProductGallery = (props: any) => {
	return <OverriddenProductGallerySection {...props} />;
};
