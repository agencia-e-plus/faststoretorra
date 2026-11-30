import { describe, expect, test } from 'bun:test';

import { resourceOrigin, resolveSlides } from './resolve-slides';
import type { BannerSliderSlide } from './banner-slider.types';

const slide = (id: string): BannerSliderSlide => ({
	desktop: `https://cdn.example/${id}-d.jpg`,
	mobile: `https://cdn.example/${id}-m.jpg`,
	alt: id,
});

describe('resolveSlides', () => {
	test('keeps every slide lazy when preload is off', () => {
		// Sem `preload` o slider não é o herói da página: nenhum slide dele pode disputar banda
		// com a imagem do LCP, nem mesmo o primeiro.
		const [first, second] = resolveSlides('1920x550 | 570x650', [slide('a'), slide('b')], false);

		expect(first?.loading).toBe('lazy');
		expect(first?.fetchPriority).toBe('auto');
		expect(first?.deferSrc).toBe(false);
		expect(second?.loading).toBe('lazy');
		expect(second?.fetchPriority).toBe('low');
		expect(second?.deferSrc).toBe(true);
	});

	test('marks only the first slide as eager when preload is on', () => {
		const [first, second] = resolveSlides('1920x550 | 570x650', [slide('a'), slide('b')], true);

		expect(first?.fetchPriority).toBe('high');
		expect(first?.loading).toBe('eager');
		expect(first?.deferSrc).toBe(false);
		expect(second?.loading).toBe('lazy');
		expect(second?.fetchPriority).toBe('low');
		expect(second?.deferSrc).toBe(true);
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

describe('resolveSlides decoims quality', () => {
	test('rewrites decoims banner URLs through /image?quality=original', () => {
		const [first] = resolveSlides(
			'1920x550 | 570x650',
			[
				{
					desktop: 'https://decoims.com/lojastorra-2/hero-d.jpg',
					mobile: 'https://decoims.com/lojastorra-2/hero-m.jpg',
					alt: 'hero',
				},
			],
			true,
		);

		expect(first?.desktop).toContain('https://decoims.com/image?');
		expect(first?.desktop).toContain('quality=original');
		expect(first?.desktop).toContain('width=1920');
		expect(first?.mobile).toContain('quality=original');
		expect(first?.mobile).toContain('width=570');
	});
});
