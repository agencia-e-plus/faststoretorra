import { BannerMosaic as BannerMosaicComponent, BannerMosaicProps } from './BannerMosaic';

/** Preview local: ignora props do CMS e renderiza o mock (mesmo objeto dos `default` do schema). */
export const BannerMosaic = (props: BannerMosaicProps) => {
	return <BannerMosaicComponent {...props} />;
};

export { BannerMosaicSchema } from './BannerMosaic';
