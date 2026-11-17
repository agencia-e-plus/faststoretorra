import { NextSeo } from 'next-seo';

// Store logo from the VTEX file manager (same asset as the header logo). Hosted
// there because FastStore only copies fonts/svg/txt/json/ico from `public/`.
const OG_IMAGE = {
	url: 'https://torrafaststore.vtexassets.com/assets/vtex.file-manager-graphql/images/b7f2dfcc-c1e4-4363-9423-b04221fdec84___fa12cc6854d186856082e00c7d5997c5.png',
	width: 2038,
	height: 986,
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
