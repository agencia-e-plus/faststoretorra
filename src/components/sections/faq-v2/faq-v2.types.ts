import type { Matchable } from '../../../sdk/matcher';
import type { SectionProps } from '../../ui/Section';

export interface FAQV2Question {
	question: string;
	answer: string;
}

export interface FAQV2Entry extends Matchable {
	title?: string;
	description?: string;
	questions: FAQV2Question[];
}

export interface FAQV2Props {
	sectionProps: SectionProps;
	faqList?: FAQV2Entry[];
	skipLazyLoadingSection?: boolean;
}
