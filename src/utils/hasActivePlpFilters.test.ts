import { describe, expect, test } from 'bun:test';

import { hasActivePlpFilters } from './hasActivePlpFilters';

describe('hasActivePlpFilters', () => {
	test('categoria, fuzzy e operator não são filtro', () => {
		expect(
			hasActivePlpFilters([
				{ key: 'category-1', value: 'feminino' },
				{ key: 'fuzzy', value: '0' },
				{ key: 'operator', value: 'and' },
			]),
		).toBe(false);
	});

	test('marca da rota não é filtro; outra marca é', () => {
		const pageFacets = [{ key: 'brand', value: 'Sawary' }];

		expect(hasActivePlpFilters([{ key: 'brand', value: 'Sawary' }], pageFacets)).toBe(false);
		expect(
			hasActivePlpFilters(
				[
					{ key: 'brand', value: 'Sawary' },
					{ key: 'brand', value: 'Grendha' },
				],
				pageFacets,
			),
		).toBe(true);
	});

	test('facet fixo do CMS não é filtro; tamanho aplicado depois é', () => {
		const pageFacets = [{ key: 'brand', value: 'Grendene' }];

		expect(hasActivePlpFilters([{ key: 'brand', value: 'Grendene' }], pageFacets)).toBe(false);
		expect(
			hasActivePlpFilters(
				[
					{ key: 'brand', value: 'Grendene' },
					{ key: 'tamanho', value: '38' },
				],
				pageFacets,
			),
		).toBe(true);
	});

	test('marca na query de uma categoria continua sendo filtro', () => {
		expect(
			hasActivePlpFilters(
				[
					{ key: 'category-1', value: 'feminino' },
					{ key: 'brand', value: 'Sawary' },
				],
				[{ key: 'category-1', value: 'feminino' }],
			),
		).toBe(true);
	});
});
