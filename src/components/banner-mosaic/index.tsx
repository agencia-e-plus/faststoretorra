import { BannerMosaic as BannerMosaicComponent, BannerMosaicProps } from './BannerMosaic';

/** Props do CMS / da página; valores iniciais vêm de `default` em `BannerMosaicSchema` (mock). */
export const BannerMosaic = (props: BannerMosaicProps) => {
	return <BannerMosaicComponent {...props} />;
};

export { BannerMosaicSchema } from './BannerMosaic';
