import { Benefits as BenefitsComponent, BenefitsProps } from './Benefits';

import { BENEFITS_MOCK } from './benefits.mock';

export const Benefits = (_props: BenefitsProps) => {
	return <BenefitsComponent {...BENEFITS_MOCK} />;
};

export { BenefitsSchema } from './Benefits';
