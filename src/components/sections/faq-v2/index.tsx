import { FAQV2 as FAQV2Component } from './FAQV2';
import type { FAQV2Props } from './faq-v2.types';

export const FAQV2 = (props: FAQV2Props) => {
	return <FAQV2Component {...props} />;
};

export { FAQV2Schema } from './faq-v2-schemas';
