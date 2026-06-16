import type { SectionProps } from '../../ui/Section';

export interface OurStoresProps {
	sectionProps: SectionProps;
	preload?: boolean;
	mobile: string;
	desktop: string;
	alt: string;
}

export interface AutocompleteOption {
	value: string;
	label: string;
	match: boolean;
}
