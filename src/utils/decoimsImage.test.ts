import { describe, expect, test } from 'bun:test';

import { optimizeDecoimsUrl } from './decoimsImage';

describe('optimizeDecoimsUrl', () => {
	test('rewrites direct decoims asset to /image proxy with original quality', () => {
		const out = optimizeDecoimsUrl('https://decoims.com/lojastorra-2/2026/11/hero.jpg', {
			width: 1920,
			height: 550,
			quality: 'original',
		});

		expect(out).toBe(
			'https://decoims.com/image?fit=cover&width=1920&height=550&quality=original&src=lojastorra-2%2F2026%2F11%2Fhero.jpg',
		);
	});

	test('upgrades quality on an existing /image URL', () => {
		const out = optimizeDecoimsUrl(
			'https://decoims.com/image?fit=cover&width=800&quality=low&src=lojastorra-2%2Fhero.jpg',
			{ width: 1920, quality: 'high' },
		);

		expect(out).toContain('quality=high');
		expect(out).toContain('width=1920');
		expect(out).toContain('src=lojastorra-2%2Fhero.jpg');
	});

	test('serves AVIF assets directly (proxy answers 415 for AVIF)', () => {
		const src = 'https://decoims.com/lojastorra-2/2026/09/app-mobile.avif';
		expect(optimizeDecoimsUrl(src, { width: 401, height: 280, quality: 'original' })).toBe(src);
		expect(
			optimizeDecoimsUrl(
				'https://decoims.com/image?fit=cover&width=800&quality=low&src=lojastorra-2%2Fapp-mobile.avif',
				{ width: 401 },
			),
		).toBe('https://decoims.com/lojastorra-2/app-mobile.avif');
	});

	test('leaves non-decoims URLs unchanged', () => {
		const src =
			'https://torrafaststore.vtexassets.com/assets/vtex.file-manager-graphql/images/abc.webp';
		expect(optimizeDecoimsUrl(src, { width: 1440, quality: 'original' })).toBe(src);
	});

	test('passthrough for relative and invalid values', () => {
		expect(optimizeDecoimsUrl('/local.jpg', { width: 100 })).toBe('/local.jpg');
		expect(optimizeDecoimsUrl(undefined, { width: 100 })).toBeUndefined();
	});
});
