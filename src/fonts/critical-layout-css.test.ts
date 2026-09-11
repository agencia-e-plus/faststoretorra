import { describe, expect, test } from 'bun:test';

import { CRITICAL_LAYOUT_CSS } from './critical-layout-css';

describe('CRITICAL_LAYOUT_CSS', () => {
	test('reserves header, hero and benefits space before Tailwind loads', () => {
		expect(CRITICAL_LAYOUT_CSS).toContain('[data-header-spacer]');
		expect(CRITICAL_LAYOUT_CSS).toContain('[data-banner-slider]');
		expect(CRITICAL_LAYOUT_CSS).toContain('[data-benefits]');
		expect(CRITICAL_LAYOUT_CSS).toContain('aspect-ratio:570/650');
	});
});
