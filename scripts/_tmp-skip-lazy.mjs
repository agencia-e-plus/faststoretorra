import { readFileSync, writeFileSync } from 'node:fs';

const SKIP_DESC =
	'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.';

const SKIP_BLOCK_JSONC = `\t\t\t"skipLazyLoadingSection": {
\t\t\t\t"type": "boolean",
\t\t\t\t"title": "Skip lazy loading",
\t\t\t\t"description": "${SKIP_DESC}",
\t\t\t\t"default": true,
\t\t\t},
`;

const SKIP_PROP_SCHEMA = {
	type: 'boolean',
	title: 'Skip lazy loading',
	description: SKIP_DESC,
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

const JSONC_MAP = {
	BannerSlider: 'cms/faststore/components/cms_component__bannerslider.jsonc',
	BannerMosaic: 'cms/faststore/components/cms_component__bannermosaic.jsonc',
	Benefits: 'cms/faststore/components/cms_component__benefits.jsonc',
	ProductShelf: 'cms/faststore/components/cms_component__productshelf.jsonc',
	SearchResult: 'cms/faststore/components/cms_component__searchresult.jsonc',
	CampaignCarouselPLP: 'cms/faststore/components/cms_component__campaigncarouselplp.jsonc',
	DescriptionSEOPLP: 'cms/faststore/components/cms_component__descriptionseoplp.jsonc',
	FAQV2: 'cms/faststore/components/cms_component__faqv2.jsonc',
	CategoryList: 'cms/faststore/components/cms_component__categorylist.jsonc',
	KonfidencyReviews: 'cms/faststore/components/cms_component__konfidencyreviews.jsonc',
};

for (const [name, path] of Object.entries(JSONC_MAP)) {
	let text = readFileSync(path, 'utf8');
	if (text.includes('skipLazyLoadingSection')) {
		console.log(`jsonc skip (already): ${name}`);
		continue;
	}
	const needle = `"properties": {\n\t\t\t"sectionProps"`;
	if (!text.includes(needle)) throw new Error(`Cannot find needle in ${path}`);
	text = text.replace(needle, `"properties": {\n${SKIP_BLOCK_JSONC}\t\t\t"sectionProps"`);
	if (!text.includes('skipLazyLoadingSection')) throw new Error(`Failed to patch ${path}`);
	writeFileSync(path, text);
	console.log(`jsonc ok: ${name}`);
}

const schemaPath = 'cms/faststore/schema.json';
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
for (const name of SECTIONS) {
	const comp = schema.components[name];
	if (!comp?.properties) throw new Error(`Missing flat component ${name}`);
	if (comp.properties.skipLazyLoadingSection) {
		console.log(`schema skip (already): ${name}`);
		continue;
	}
	comp.properties = { skipLazyLoadingSection: SKIP_PROP_SCHEMA, ...comp.properties };
	console.log(`schema ok: ${name}`);
}
writeFileSync(schemaPath, `${JSON.stringify(schema, null, '\t')}\n`);

const CONTENT_SECTIONS = new Set(SECTIONS);
for (const file of ['cms/content/home.json', 'cms/content/plp.json']) {
	const data = JSON.parse(readFileSync(file, 'utf8'));
	let n = 0;
	for (const section of data.sections ?? []) {
		if (!CONTENT_SECTIONS.has(section.name)) continue;
		if (!section.data) section.data = {};
		if (section.data.skipLazyLoadingSection === true) continue;
		section.data = { skipLazyLoadingSection: true, ...section.data };
		n++;
	}
	writeFileSync(file, `${JSON.stringify(data, null, '\t')}\n`);
	console.log(`content ${file}: updated ${n} section(s)`);
}

const global = JSON.parse(readFileSync('cms/content/globalSections.json', 'utf8'));
for (const section of global.sections ?? []) {
	if (section.name === 'Header' || section.name === 'Footer') {
		console.log(`global ${section.name}: skip=${section.data?.skipLazyLoadingSection}`);
	}
}
