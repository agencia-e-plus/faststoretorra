import type { ThreeBannerGridProps } from './ThreeBannerGrid';

const DEFAULT_SECTION_PROPS: ThreeBannerGridProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Bloco `site/sections/ThreeBannerGrid.tsx`, página App Torra (`/app-torra`). */
export const THREE_BANNER_GRID_MOCK: ThreeBannerGridProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	OneImage: {
		src: 'https://assets.decocache.com/lojastorra-2/4809370b-9b69-4b9d-9972-176a461d6a20/10X-sem-juros.png',
		height: 133,
		width: 210,
	},
	TwoImage: {
		src: 'https://assets.decocache.com/lojastorra-2/b55fea05-6e62-4daa-860f-a51f36161758/Clique-e-Retire.png',
		height: 133,
		width: 311,
	},
	ThreeImage: {
		src: 'https://assets.decocache.com/lojastorra-2/0924b7d2-e960-489f-bbb3-4eff87381254/diferenciais.png',
		height: 263,
		width: 720,
	},
	mainImageOnLeft: false,
};
