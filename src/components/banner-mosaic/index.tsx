import { BannerMosaic as BannerMosaicComponent, BannerMosaicProps } from './BannerMosaic';
import { BANNER_MOSAIC_MOCK } from './banner-mosaic.mock';

/** Preview local: ignora props do CMS e renderiza o mock (mesmo objeto dos `default` do schema). */
export const BannerMosaic = (_props: BannerMosaicProps) => {
	return <BannerMosaicComponent {...BANNER_MOSAIC_MOCK} />;
};

export { BannerMosaicSchema } from './BannerMosaic';
