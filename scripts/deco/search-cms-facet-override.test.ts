import { beforeAll, describe, expect, mock, test } from 'bun:test';

mock.module('@faststore/core', () => ({
	isPLP: (context: { data?: { collection?: unknown } } | undefined) => Boolean(context?.data?.collection),
}));

let search: typeof import('../../src/sdk/vtex/search');

beforeAll(async () => {
	search = await import('../../src/sdk/vtex/search');
});

/**
 * Landing /homem-aranha: CMS fixa `c=421` + `personagem=homem aranha`. Ao marcar "Angel" na
 * sidebar a busca deve trocar o personagem, não somar (OR) com o do CMS.
 */
const category = { key: 'c', value: '421' };
const spiderMan = { key: 'personagem', value: 'homem aranha' };
const angel = { key: 'personagem', value: 'angel' };
const stitch = { key: 'personagem', value: 'stitch' };
const brand = { key: 'brand', value: 'marvel' };
const searchProps = { type: 'advanced' as const, selectedFacets: [category, spiderMan] };

const resolve = (selectedFacets: unknown[], plpContext?: unknown) =>
	search.resolveAutoSearchConfig({
		searchProps,
		plpContext: plpContext as never,
		state: { selectedFacets, sort: 'release_desc', term: null, page: 0 } as never,
		itemsPerPage: 24,
	}).selectedFacets;

describe('facet do CMS substituído pela escolha do usuário', () => {
	test('sem filtro do usuário mantém os facets do CMS', () => {
		expect(resolve([category, spiderMan])).toEqual([category, spiderMan]);
	});

	test('outro valor da mesma key substitui o do CMS', () => {
		expect(resolve([category, spiderMan, angel])).toEqual([category, angel]);
		expect(resolve([angel])).toEqual([category, angel]);
	});

	test('multi-seleção do usuário na mesma key continua OR entre os escolhidos', () => {
		expect(resolve([category, spiderMan, angel, stitch])).toEqual([category, angel, stitch]);
	});

	test('filtro de outra key não remove o facet do CMS', () => {
		expect(resolve([category, spiderMan, brand])).toEqual([category, spiderMan, brand]);
	});

	test('facets da coleção VTEX não são removidos', () => {
		const plp = { data: { collection: { meta: { selectedFacets: [spiderMan] } }, search: { metadata: {} } } };
		expect(resolve([spiderMan, angel], plp)).toContainEqual(spiderMan);
	});
});
