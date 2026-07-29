import type { Matchable } from '../../../sdk/matcher';
import type { SectionProps } from '../../ui/Section';

export interface DescriptionSEOPLPEntry extends Matchable {
	description: string;
}

export interface DescriptionSEOPLPProps {
	sectionProps: SectionProps;
	descriptionsSEOPLPs?: DescriptionSEOPLPEntry[];
	skipLazyLoadingSection?: boolean;
}
