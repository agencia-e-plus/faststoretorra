import { CampaignCarouselPLP as CampaignCarouselPLPComponent } from './CampaignCarouselPLP';
import type { CampaignCarouselPLPProps } from './campaign-carousel-plp.types';

export const CampaignCarouselPLP = (props: CampaignCarouselPLPProps) => {
	return <CampaignCarouselPLPComponent {...props} />;
};

export { CampaignCarouselPLPSchema } from './campaign-carousel-plp-schemas';
