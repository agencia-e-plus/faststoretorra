import { beforeAll, describe, expect, mock, test } from 'bun:test';

// `@faststore/core` só resolve dentro do build do Next (`@generated`); aqui basta o type guard.
mock.module('@faststore/core', () => ({
	isPLP: (context: { data?: { collection?: unknown } } | undefined) => Boolean(context?.data?.collection),
}));

let search: typeof import('../../src/sdk/vtex/search');

beforeAll(async () => {
	search = await import('../../src/sdk/vtex/search');
});

/**
 * O CMS da Deco grava `"selectedFacets": [{}]` quando alguém adiciona um item em
 * "Filtros base" e não preenche (incidente 2026-11-11: todas as PLPs ficaram sem
 * produtos). `IStoreSelectedFacet` exige `key` e `value` (String!), então um `{}`
 * na variável derruba a query inteira com 500. Facets incompletos devem ser
 * descartados antes de chegar ao GraphQL.
 */
const category = { key: 'category-1', value: 'Masculino' };
const incomplete = [{}, { key: 'category-2' }, { value: 'x' }, { key: '', value: '' }, null] as never[];

describe('facets vazios vindos do CMS', () => {
	test('getFlattenSelectedFacets descarta facets sem key/value', () => {
		expect(search.getFlattenSelectedFacets([category, ...incomplete])).toEqual([category]);
		expect(search.getFlattenSelectedFacets({} as never)).toEqual([]);
	});

	test('parseSearchProps (advanced) não envia {} para a query', () => {
		const variables = search.parseSearchProps({
			type: 'advanced',
			first: 36,
			sort: 'release_desc',
			selectedFacets: [category, {}] as never,
		});
		expect(variables.selectedFacets).toEqual([category]);
	});

	test('mergeSelectedFacetsByKeyPriority ignora facets incompletos', () => {
		expect(search.mergeSelectedFacetsByKeyPriority([category], incomplete)).toEqual([category]);
	});

	test('getDefaultSelectedFacets ignora o [{}] do CMS', () => {
		expect(search.getDefaultSelectedFacets({ type: 'advanced', selectedFacets: [{}] as never })).toEqual([]);
	});

	test('resolveAutoSearchConfig não propaga {} do CMS nem do estado', () => {
		const resolved = search.resolveAutoSearchConfig({
			searchProps: { type: 'advanced', selectedFacets: [{}] as never },
			state: { selectedFacets: [category, {} as never], sort: 'release_desc', term: null, page: 0 } as never,
			itemsPerPage: 24,
		});
		expect(resolved.selectedFacets).toEqual([category]);
	});
});
