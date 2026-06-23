import type { BannerFullWidthProps } from './BannerFullWidth';

const DEFAULT_SECTION_PROPS: BannerFullWidthProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Bloco `site/sections/Images/BannerFullWidth.tsx` — 1ª ocorrência (topo), página App Torra. */
export const BANNER_FULL_WIDTH_MOCK: BannerFullWidthProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	desktop: {
		src: 'https://assets.decocache.com/lojastorra-2/21ab78d8-bf8c-466b-8af7-308e816ae84b/Banner_Topo_Desktop.png',
		width: 469,
	},
	mobile: {
		src: 'https://assets.decocache.com/lojastorra-2/7005f2b3-1871-4189-ba1a-a7bc9d9d47c8/Banner_Topo_Mobile.png',
		width: 578,
	},
	href: 'https://app.lojastorra.com.br/Jsk9/v5jrja93',
	alt: 'Baixe o APP Torra. Vem conhecer os benefícios! Ganhe 10% de desconto na primeira compra.',
};

/** Bloco `site/sections/Images/BannerFullWidth.tsx` — 2ª ocorrência (download), página App Torra. */
export const BANNER_FULL_WIDTH_DOWNLOAD_MOCK: BannerFullWidthProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	desktop: {
		src: 'https://assets.decocache.com/lojastorra-2/ba73efd2-d40c-4332-af73-ad98e44aa8a5/banner-download-app-desktop.png',
		width: 340,
	},
	mobile: {
		src: 'https://assets.decocache.com/lojastorra-2/968ed8a3-5575-4cd3-b17b-b66796259398/banner-download-app-mobile.png',
		width: 578,
	},
	href: 'https://app.lojastorra.com.br/Jsk9/v5jrja93',
	alt: 'Baixe o APP Torra. Vem conhecer os benefícios! Ganhe 10% de desconto na primeira compra.',
};
