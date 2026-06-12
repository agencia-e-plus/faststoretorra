import type { Matchable } from '../../../sdk/matcher';
import type { SectionProps } from '../../ui/Section';

export interface SuggestionsPLPItem {
	title?: string;
	href?: string;
}

export interface SuggestionsPLPGroup extends Matchable {
	label?: string;
	suggestions?: SuggestionsPLPItem[];
}

export interface SuggestionsPLPProps {
	sectionProps: SectionProps;
	groups?: SuggestionsPLPGroup[];
}
