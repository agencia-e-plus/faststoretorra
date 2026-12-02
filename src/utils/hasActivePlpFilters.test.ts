import { describe, expect, test } from 'bun:test';

import { categoryFacetsFromPath, hasActivePlpFilters } from './hasActivePlpFilters';

describe('hasActivePlpFilters', () => {
	test('categoria da rota, fuzzy e operator não são filtro', () => {
		expect(
			hasActivePlpFilters(
				[
					{ key: 'category-1', value: 'feminino' },
					{ key: 'fuzzy', value: '0' },
					{ key: 'operator', value: 'and' },
				],
				[{ key: 'category-1', value: 'feminino' }],
			),
		).toBe(false);
	});

	test('categoria da rota casa sem diferenciar caixa nem acento', () => {
		expect(
			hasActivePlpFilters([{ key: 'category-1', value: 'Calcados' }], [{ key: 'category-1', value: 'calçados' }]),
		).toBe(false);
	});

	test('departamento escolhido numa coleção (/outlet) é filtro', () => {
		expect(
			hasActivePlpFilters(
				[
					{ key: 'productClusterIds', value: '123' },
					{ key: 'category-1', value: 'feminino' },
				],
				[{ key: 'productClusterIds', value: '123' }],
			),
		).toBe(true);
	});

	test('subcategoria escolhida em /novidades é filtro', () => {
		expect(
			hasActivePlpFilters([
				{ key: 'category-1', value: 'calcados' },
				{ key: 'category-3', value: 'botas' },
			]),
		).toBe(true);
	});

	test('subcategoria abaixo da categoria da rota é filtro', () => {
		expect(
			hasActivePlpFilters(
				[
					{ key: 'category-1', value: 'feminino' },
					{ key: 'category-2', value: 'vestidos' },
				],
				[{ key: 'category-1', value: 'feminino' }],
			),
		).toBe(true);
	});

	test('categorias fixas do CMS numa landing não são filtro', () => {
		const pageFacets = [
			{ key: 'category-1', value: 'feminino' },
			{ key: 'category-2', value: 'vestidos' },
		];

		expect(hasActivePlpFilters(pageFacets, pageFacets)).toBe(false);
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

describe('categoryFacetsFromPath', () => {
	test('cada segmento vira category-N', () => {
		expect(categoryFacetsFromPath('/feminino/vestidos')).toEqual([
			{ key: 'category-1', value: 'feminino' },
			{ key: 'category-2', value: 'vestidos' },
		]);
	});

	test('raiz não tem categoria', () => {
		expect(categoryFacetsFromPath('/')).toEqual([]);
	});
});
