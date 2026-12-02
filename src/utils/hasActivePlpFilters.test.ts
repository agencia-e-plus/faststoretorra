import { describe, expect, test } from 'bun:test';

import { hasActivePlpFilters } from './hasActivePlpFilters';

describe('hasActivePlpFilters', () => {
	test('fuzzy e operator não são filtro', () => {
		expect(
			hasActivePlpFilters([
				{ key: 'fuzzy', value: '0' },
				{ key: 'operator', value: 'and' },
			]),
		).toBe(false);
	});

	test('categoria da rota não é filtro; subcategoria aplicada depois é', () => {
		const pageFacets = [{ key: 'category-1', value: 'feminino' }];

		expect(hasActivePlpFilters([{ key: 'category-1', value: 'feminino' }], pageFacets)).toBe(false);
		expect(
			hasActivePlpFilters(
				[
					{ key: 'category-1', value: 'feminino' },
					{ key: 'category-2', value: 'blusas' },
				],
				pageFacets,
			),
		).toBe(true);
	});

	test('categoria escolhida fora da base da página (ex. cluster /novidades) é filtro', () => {
		expect(
			hasActivePlpFilters(
				[
					{ key: 'productClusterIds', value: '4868' },
					{ key: 'category-1', value: 'jeans' },
				],
				[{ key: 'productClusterIds', value: '4868' }],
			),
		).toBe(true);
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
