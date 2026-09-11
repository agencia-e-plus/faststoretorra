import { describe, expect, test } from 'bun:test';

import { resourceOrigin, resolveSlides } from './resolve-slides';
import type { BannerSliderSlide } from './banner-slider.types';

const slide = (id: string): BannerSliderSlide => ({
	desktop: `https://cdn.example/${id}-d.jpg`,
	mobile: `https://cdn.example/${id}-m.jpg`,
	alt: id,
});

describe('resolveSlides', () => {
	test('marks only the first slide as eager and defers the rest', () => {
		const [first, second] = resolveSlides('1920x550 | 570x650', [slide('a'), slide('b')], false);

		expect(first?.loading).toBe('eager');
		expect(first?.fetchPriority).toBe('auto');
		expect(first?.deferSrc).toBe(false);
		expect(second?.loading).toBe('lazy');
		expect(second?.fetchPriority).toBe('low');
		expect(second?.deferSrc).toBe(true);
	});

	test('raises fetch priority on the first slide when preload is on', () => {
		const [first] = resolveSlides('1920x550 | 570x650', [slide('a')], true);
		expect(first?.fetchPriority).toBe('high');
		expect(first?.loading).toBe('eager');
		expect(first?.deferSrc).toBe(false);
	});
});

describe('resourceOrigin', () => {
	test('returns the origin of an absolute URL', () => {
		expect(resourceOrigin('https://decoims.com/lojastorra-2/hero.jpg')).toBe('https://decoims.com');
	});

	test('ignores relative and invalid URLs', () => {
		expect(resourceOrigin('/local.webp')).toBeUndefined();
		expect(
			resourceOrigin('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='),
		).toBeUndefined();
		expect(resourceOrigin(undefined)).toBeUndefined();
	});
});
