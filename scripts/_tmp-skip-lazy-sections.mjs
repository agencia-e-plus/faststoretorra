import { readFileSync, writeFileSync } from 'node:fs';

const SKIP_PROP = {
	type: 'boolean',
	title: 'Skip lazy loading',
	description:
		'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
	default: true,
};

const SECTIONS = [
	'BannerSlider',
	'BannerMosaic',
	'Benefits',
	'ProductShelf',
	'SearchResult',
	'CampaignCarouselPLP',
	'DescriptionSEOPLP',
	'FAQV2',
	'CategoryList',
	'KonfidencyReviews',
];

const path = 'cms/faststore/sections.json';
const sections = JSON.parse(readFileSync(path, 'utf8'));

for (const name of SECTIONS) {
	const entry = sections.find((s) => s.name === name);
	if (!entry?.schema?.properties) throw new Error(`Missing section ${name}`);
	if (entry.schema.properties.skipLazyLoadingSection) {
		console.log(`sections skip (already): ${name}`);
		continue;
	}
	entry.schema.properties = {
		skipLazyLoadingSection: SKIP_PROP,
		...entry.schema.properties,
	};
	console.log(`sections ok: ${name}`);
}

writeFileSync(path, `${JSON.stringify(sections, null, '\t')}\n`);
