import { BannerMosaic as BannerMosaicComponent, BannerMosaicProps } from './BannerMosaic';
import { BANNER_MOSAIC_MOCK } from './banner-mosaic.mock';

/** Props do CMS / da página. */
export const BannerMosaic = (props: BannerMosaicProps) => {
	return <BannerMosaicComponent {...BANNER_MOSAIC_MOCK} sectionProps={props.sectionProps} />;
};

export { BannerMosaicSchema } from './BannerMosaic';
