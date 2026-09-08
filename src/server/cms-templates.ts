import type { PageContent } from './deco-cms-adapter';

export function prioritizeHomepageHero(page: PageContent): PageContent {
	const heroIndex = page.sections.findIndex((section) => section.$componentKey === 'BannerSlider');
	if (heroIndex < 0) return page;
	return {
		...page,
		sections: page.sections.map((section, index) =>
			index === heroIndex ? { ...section, data: { ...section.data, preload: true } } : section,
		),
	};
}

const templateValue = (page: PageContent) => {
	const template = page.settings.template as { value?: string } | undefined;
	return template?.value?.trim() ?? '';
};

const normalize = (value: string) =>
	`/${value
		.replace(/^\/+|\/+$/g, '')
		.replace(/\/+/g, '/')
		.replace(/\s+/g, '')
		.toLowerCase()}`;

export function selectListingTemplate(pages: PageContent[], pathname: string): PageContent | undefined {
	let candidate = normalize(pathname);
	while (candidate) {
		const match = pages.find((page) => templateValue(page) && normalize(templateValue(page)) === candidate);
		if (match) return match;
		candidate = candidate.slice(0, candidate.lastIndexOf('/'));
	}
	return pages.find((page) => !templateValue(page)) ?? pages[0];
}

export function selectProductTemplate(pages: PageContent[], breadcrumbPaths: string[]): PageContent | undefined {
	const paths = [...breadcrumbPaths].reverse().map(normalize);
	const product = paths[0];
	const candidates = product ? [product] : [];
	if (product) {
		let withoutSku = product;
		while (/-\d+\/p$/.test(withoutSku)) {
			withoutSku = withoutSku.replace(/-\d+\/p$/, '/p');
			candidates.push(withoutSku);
		}
	}
	candidates.push(...paths.slice(1));
	for (const candidate of candidates) {
		const page = pages.find((entry) => templateValue(entry) && normalize(templateValue(entry)) === candidate);
		if (page) return page;
	}
	return pages.find((page) => !templateValue(page)) ?? pages[0];
}
