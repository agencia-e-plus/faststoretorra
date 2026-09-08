'use client';

import { BannerMosaic as BannerMosaicComponent, BannerMosaicProps } from './BannerMosaic';

/** Props do CMS / da página. Sem conteúdo cadastrado, o componente retorna null. */
export const BannerMosaic = (props: BannerMosaicProps) => {
	return <BannerMosaicComponent {...props} />;
};
