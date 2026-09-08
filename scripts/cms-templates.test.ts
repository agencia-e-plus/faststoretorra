import { expect, test } from 'bun:test';

import type { PageContent } from '../src/server/deco-cms-adapter';
import { prioritizeHomepageHero, selectListingTemplate, selectProductTemplate } from '../src/server/cms-templates';

function page(id: string, template?: string): PageContent {
	return {
		id,
		name: id,
		sections: [],
		settings: template === undefined ? {} : { template: { value: template } },
		status: 'published',
		type: 'template',
		versionId: null,
	};
}

test('prioritizes only the first homepage banner without changing CMS content or later sections', () => {
	const original = page('home');
	original.sections = [
		{ $componentKey: 'BannerSlider', name: 'Hero', data: { preload: false, slides: ['hero', 'secondary'] } },
		{ $componentKey: 'Benefits', name: 'Benefits', data: { title: 'Benefits' } },
		{ $componentKey: 'BannerSlider', name: 'Campaign', data: { preload: false, slides: ['campaign'] } },
	];
	const result = prioritizeHomepageHero(original);
	expect(result.sections[0].data.preload).toBe(true);
	expect(result.sections[0].data.slides).toBe(original.sections[0].data.slides);
	expect(result.sections[1]).toBe(original.sections[1]);
	expect(result.sections[2]).toBe(original.sections[2]);
	expect(original.sections[0].data.preload).toBe(false);
	const empty = page('empty');
	expect(prioritizeHomepageHero(empty)).toBe(empty);
});

test('selects the most specific listing template before its parent and generic fallback', () => {
	const generic = page('generic');
	const department = page('department', '/department');
	const category = page('category', ' /DEPARTMENT/CATEGORY/ ');
	const subcategory = page('subcategory', '/department/category/subcategory');

	expect(
		selectListingTemplate([generic, department, category, subcategory], '/department/category/subcategory/item'),
	).toBe(subcategory);
	expect(
		selectListingTemplate([generic, department, category, subcategory], '/department/category/subcategory'),
	).toBe(subcategory);
	expect(selectListingTemplate([generic, department, category], '/department/category/other')).toBe(category);
	expect(selectListingTemplate([generic, department, category], '/department/other')).toBe(department);
	expect(selectListingTemplate([generic, department], '/unknown')).toBe(generic);
});

test('selects product templates by SKU URL, product URL, then breadcrumb hierarchy', () => {
	const generic = page('generic');
	const department = page('department', '/department/');
	const category = page('category', '/department/category/');
	const product = page('product', '/product/p');
	const sku = page('sku', '/product-123/p');
	const breadcrumbPaths = ['/department/', '/department/category/', '/product-123/p'];

	expect(selectProductTemplate([generic, category, sku, product, department], breadcrumbPaths)).toBe(sku);
	expect(selectProductTemplate([generic, category, product, department], breadcrumbPaths)).toBe(product);
	expect(selectProductTemplate([generic, category, department], breadcrumbPaths)).toBe(category);
});

test('uses the generic product template and preserves first-page fallback order', () => {
	const generic = page('generic');
	const first = page('first', '/unrelated');

	expect(selectProductTemplate([first, generic], ['/not-found/p'])).toBe(generic);
	expect(selectProductTemplate([first], ['/not-found/p'])).toBe(first);
	expect(selectProductTemplate([], ['/not-found/p'])).toBeUndefined();
});
