/**
 * Rules that keep imported FastStore CMS section data acceptable to `deco check` without
 * changing what renders. The build runs `deco check`, so content it rejects fails the deploy:
 * the importer applies these to every section it writes (the same rules the one-time content
 * cleanup applied to the saved blocks when the store moved to Deco CMS v8).
 *
 * Each rule drops a field no component reads, a value equal to the component default, or
 * rewrites a value into the type the section's `Props` declares, keeping what it parses to.
 */

type Data = Record<string, unknown>;

const isRecord = (value: unknown): value is Data =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

function walk(value: unknown, visit: (node: Data) => void): void {
	if (Array.isArray(value)) value.forEach((child) => walk(child, visit));
	else if (isRecord(value)) {
		visit(value);
		Object.values(value).forEach((child) => walk(child, visit));
	}
}

const drop = (node: Data, ...keys: string[]) => keys.forEach((key) => delete node[key]);

/** Sections whose `gaEvent.eventType` defaults to `'both'` (resolvePromotion), a value Props don't list. */
const GA_EVENT_DEFAULT_BOTH = new Set(['CampaignCarouselPLP', 'BannerWithButton', 'ImageGallery']);

/** Normalise one FastStore section's data (by its section name) in place, and return it. */
export function checkCleanSectionData(section: string, data: Data): Data {
	if (GA_EVENT_DEFAULT_BOTH.has(section)) {
		walk(data, (node) => {
			if (isRecord(node.gaEvent) && node.gaEvent.eventType === 'both') delete node.gaEvent.eventType;
		});
	}
	switch (section) {
		case 'Header': {
			if (data.useAlgoliaAutocomplete === false) drop(data, 'useAlgoliaAutocomplete');
			drop(data, 'logo');
			if (isRecord(data.alertCarousel)) {
				if (data.alertCarousel.carouselInterval === 5) drop(data.alertCarousel, 'carouselInterval');
				drop(data.alertCarousel, 'mobileBanners');
			}
			break;
		}
		case 'Footer': {
			// The footer logo comes from GlobalConfig; certificate sizes are strings parseInt reads.
			drop(data, 'logo');
			for (const certificate of Array.isArray(data.certificates) ? data.certificates : []) {
				if (!isRecord(certificate)) continue;
				for (const key of ['width', 'height']) {
					if (typeof certificate[key] === 'number') certificate[key] = String(certificate[key]);
				}
			}
			break;
		}
		case 'BannerMosaic':
			drop(data, 'preload', 'sliderOptions', 'titleOptions');
			break;
		case 'Benefits':
			drop(data, 'carouselIntervalSeconds', 'layout');
			break;
		case 'ProductDetails':
			drop(data, 'imagesOneToFour', 'imagesFiveToEightRender');
			break;
		case 'ProductShelf':
			drop(data, 'backgroundColors', 'seals', 'timers');
			break;
		case 'SearchResult': {
			drop(data, 'seals', 'timers');
			for (const banner of Array.isArray(data.notFoundBanners) ? data.notFoundBanners : []) {
				if (!isRecord(banner) || !isRecord(banner.image)) continue;
				if (banner.image.width === 140) drop(banner.image, 'width');
				if (banner.image.height === 189) drop(banner.image, 'height');
			}
			break;
		}
		case 'GlobalConfig': {
			for (const seal of Array.isArray(data.seals) ? data.seals : []) {
				const matchers =
					isRecord(seal) && isRecord(seal.matcherConfig) ? seal.matcherConfig.matchers : undefined;
				for (const matcher of Array.isArray(matchers) ? matchers : []) {
					if (!isRecord(matcher)) continue;
					if (matcher.matcherType === 'cluster' && Object.hasOwn(matcher, 'id')) {
						// clusterMatcher reads `value ?? id`.
						if (matcher.value === undefined) matcher.value = matcher.id;
						drop(matcher, 'id');
					}
					if (matcher.matcherType !== 'date') continue;
					for (const key of ['start', 'end']) {
						const bound = matcher[key];
						if (bound === '')
							drop(matcher, key); // empty = unbounded
						else if (
							typeof bound === 'string' &&
							!/^\d{4}-\d{2}-\d{2}T/.test(bound) &&
							!Number.isNaN(Date.parse(bound))
						) {
							// The same wall-clock time, still without an offset (the seals dashboard shows it as is).
							matcher[key] = new Date(`${bound} UTC`).toISOString().slice(0, 19);
						}
					}
				}
			}
			break;
		}
	}
	return data;
}
