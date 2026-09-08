import { expect, test } from 'bun:test';

import imageLoader from './image-loader';

test('VTEX asset URLs preserve width and quality parameters', () => {
	const output = imageLoader({ src: 'https://torrafaststore.vtexassets.com/assets/banner.png', width: 320 });
	const params = new URL(output).searchParams;

	expect(params.get('width')).toBe('320');
	expect(params.get('quality')).toBe('8');
});

test('optimized fallback URLs always include quality', () => {
	const output = imageLoader({ src: 'https://images.example.com/banner.png', width: 320 });
	const params = new URL(output, 'https://store.example.com').searchParams;

	expect(params.get('w')).toBe('320');
	expect(params.get('q')).toBe('75');
});
