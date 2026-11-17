import { NextSeo } from 'next-seo';
import { storeUrl } from '../../../../discovery.config';

const OG_IMAGE = {
	url: `${storeUrl.replace(/\/$/, '')}/og-image.png`,
	width: 1200,
	height: 630,
	alt: 'Lojas Torra',
	type: 'image/png',
};

/**
 * Adds the `og:image` the core home `<NextSeo>` never emits (it only sets
 * og:title/description/url/type), so shared home links get a preview image.
 *
 * Injected by the deco adapter (`src/server/deco-cms-adapter.ts`) on the home
 * only — never added by hand in the editor. Same next-seo technique as
 * `src/components/sections/no-index`.
 */
export const HomeOpenGraph = () => {
	return <NextSeo openGraph={{ images: [OG_IMAGE] }} />;
};
