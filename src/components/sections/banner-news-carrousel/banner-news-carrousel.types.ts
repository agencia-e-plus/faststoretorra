import type { Matchable } from '../../../sdk/matcher';
import type { SectionProps } from '../../ui/Section';

export interface BannerNewsCarrouselBanner extends Matchable {
	desktop: string;
	mobile: string;
	alt?: string;
	altMobile?: string;
	href?: string;
	hrefMobile?: string;
	hiddenDesktop?: boolean;
	hiddenMobile?: boolean;
	gaEvent?: GAEvent;
}

export interface BannerNewsCarrouselProps {
	sectionProps: SectionProps;
	title?: string;
	banners?: BannerNewsCarrouselBanner[];
	/** Intervalo do autoplay em segundos (0 ou omitido desliga). */
	interval?: number;
	skipLazyLoadingSection?: boolean;
}
